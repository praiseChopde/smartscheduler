import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, studentId, courseId, event } = body

    // Webhook-style event log (fires to external URL if configured)
    const webhookPayload = {
      event: event ?? action,
      timestamp: new Date().toISOString(),
      studentId,
      courseId,
    }

    // Fire to external webhook if configured (n8n, Slack, etc.)
    const webhookUrl = process.env.WEBHOOK_URL
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(webhookPayload),
      }).catch(err => console.warn('Webhook delivery failed:', err))
    }

    // Handle enrollment actions
    if (action === 'enroll' && studentId && courseId) {
      // Check course capacity
      const { data: course } = await supabase
        .from('courses')
        .select('capacity, enrolled, prerequisites')
        .eq('id', courseId)
        .single()

      if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 })
      if (course.enrolled >= course.capacity) return NextResponse.json({ error: 'Course is full' }, { status: 400 })

      // Check prerequisites
      const { data: student } = await supabase
        .from('students')
        .select('completed_courses')
        .eq('id', studentId)
        .single()

      if (student && course.prerequisites?.length > 0) {
        const missing = course.prerequisites.filter(
          (p: string) => !student.completed_courses?.includes(p)
        )
        if (missing.length > 0) {
          return NextResponse.json({
            error: `Missing prerequisites: ${missing.join(', ')}`
          }, { status: 400 })
        }
      }

      // Insert enrollment
      const { error: enrollErr } = await supabase.from('enrollments').insert({
        student_id: studentId,
        course_id: courseId,
        status: 'enrolled',
      })

      if (enrollErr) throw enrollErr

      // Increment enrolled count
      await supabase.from('courses').update({ enrolled: (course.enrolled ?? 0) + 1 }).eq('id', courseId)

      // Update student's current courses
      if (student) {
        const { data: courseData } = await supabase.from('courses').select('code').eq('id', courseId).single()
        if (courseData) {
          await supabase.from('students')
            .update({ current_courses: [...(student.completed_courses ?? []), courseData.code] })
            .eq('id', studentId)
        }
      }

      return NextResponse.json({ success: true, event: 'enrolled' })
    }

    if (action === 'drop' && studentId && courseId) {
      await supabase.from('enrollments')
        .update({ status: 'dropped' })
        .eq('student_id', studentId)
        .eq('course_id', courseId)

      const { data: course } = await supabase.from('courses').select('enrolled').eq('id', courseId).single()
      if (course) {
        await supabase.from('courses').update({ enrolled: Math.max(0, (course.enrolled ?? 1) - 1) }).eq('id', courseId)
      }

      return NextResponse.json({ success: true, event: 'dropped' })
    }

    // Generic event log / webhook passthrough
    return NextResponse.json({ success: true, received: webhookPayload })
  } catch (err) {
    console.error('Enrollment API error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { supabase } from '@/lib/supabase'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { studentId, name, program, year, gpa, completedCourses, goals } = await req.json()

    // Fetch available courses from Supabase
    const { data: courses } = await supabase
      .from('courses')
      .select('code, name, credits, prerequisites, semester, description')

    const courseList = courses
      ? courses.map(c => `${c.code} — ${c.name} (${c.credits} credits, prereqs: ${c.prerequisites?.join(', ') || 'none'}): ${c.description}`).join('\n')
      : 'No courses in system yet.'

    const prompt = `You are an academic advisor AI for a university scheduling system. Analyze this student and provide structured recommendations.

STUDENT PROFILE:
- Name: ${name}
- Program: ${program}
- Year: ${year}
- GPA: ${gpa}
- Completed courses: ${completedCourses.join(', ') || 'None yet'}
- Goals/Notes: ${goals || 'Not provided'}

AVAILABLE COURSES:
${courseList}

Respond ONLY with a valid JSON object (no markdown, no preamble) with this exact structure:
{
  "summary": "2-3 sentence assessment of the student's academic standing and trajectory",
  "recommended_courses": ["COURSE_CODE_1", "COURSE_CODE_2", "COURSE_CODE_3"],
  "warnings": ["warning1 if any", "warning2 if any"],
  "risk_level": "low" | "medium" | "high",
  "advice": "1-2 sentence personalized advice for this student"
}

Risk level logic: high = GPA under 2.0 or major prerequisite gaps; medium = GPA 2.0-2.7 or some gaps; low = GPA above 2.7 and on track.
Only recommend courses whose prerequisites the student has completed.`

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : '{}'
    const clean = raw.replace(/```json|```/g, '').trim()
    const recommendation = JSON.parse(clean)

    return NextResponse.json({ recommendation, studentId })
  } catch (err) {
    console.error('AI recommendation error:', err)
    return NextResponse.json(
      { error: 'Failed to generate recommendation', recommendation: {
        summary: 'AI analysis unavailable.',
        recommended_courses: [],
        warnings: [],
        risk_level: 'low',
        advice: 'Please consult your advisor directly.',
      }},
      { status: 500 }
    )
  }
}

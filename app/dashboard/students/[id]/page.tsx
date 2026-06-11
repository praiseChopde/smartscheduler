'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Student, Course } from '@/types'
import styles from './page.module.css'

export default function StudentPage() {
  const { id } = useParams()
  const router = useRouter()
  const [student, setStudent] = useState<Student | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [enrolledIds, setEnrolledIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [aiLoading, setAiLoading] = useState(false)
  const [enrollMsg, setEnrollMsg] = useState('')

  useEffect(() => {
    async function load() {
      const [{ data: s }, { data: c }, { data: e }] = await Promise.all([
        supabase.from('students').select('*').eq('id', id).single(),
        supabase.from('courses').select('*'),
        supabase.from('enrollments').select('course_id').eq('student_id', id).eq('status', 'enrolled'),
      ])
      setStudent(s)
      setCourses(c ?? [])
      setEnrolledIds((e ?? []).map((x: { course_id: string }) => x.course_id))
      setLoading(false)
    }
    load()
  }, [id])

  async function runAI() {
    if (!student) return
    setAiLoading(true)
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          name: student.name,
          program: student.program,
          year: student.year,
          gpa: student.gpa,
          completedCourses: student.completed_courses ?? [],
          goals: '',
        }),
      })
      const { recommendation } = await res.json()
      await supabase.from('students').update({
        ai_summary: recommendation.summary,
        ai_recommendations: recommendation.recommended_courses.join(', '),
        ai_risk_flag: recommendation.risk_level,
      }).eq('id', student.id)
      setStudent(prev => prev ? { ...prev, ...{ ai_summary: recommendation.summary, ai_recommendations: recommendation.recommended_courses.join(', '), ai_risk_flag: recommendation.risk_level } } : prev)
    } finally {
      setAiLoading(false)
    }
  }

  async function enroll(courseId: string) {
    const res = await fetch('/api/enroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enroll', studentId: id, courseId }),
    })
    const data = await res.json()
    if (data.error) { setEnrollMsg(`❌ ${data.error}`); return }
    setEnrolledIds(prev => [...prev, courseId])
    setEnrollMsg('✅ Enrolled successfully!')
    setTimeout(() => setEnrollMsg(''), 3000)
  }

  async function drop(courseId: string) {
    await fetch('/api/enroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'drop', studentId: id, courseId }),
    })
    setEnrolledIds(prev => prev.filter(x => x !== courseId))
    setEnrollMsg('↩️ Course dropped.')
    setTimeout(() => setEnrollMsg(''), 3000)
  }

  if (loading) return <div className={styles.loading}>Loading student…</div>
  if (!student) return <div className={styles.loading}>Student not found.</div>

  return (
    <div className={styles.wrap}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <button className="btn btn-ghost" style={{ marginBottom: 12 }} onClick={() => router.back()}>← Back</button>
          <h1 className={styles.name}>{student.name}</h1>
          <div className={styles.meta}>
            <span className="badge badge-blue">{student.program}</span>
            <span className="badge badge-purple">Year {student.year}</span>
            <span className={`badge ${student.ai_risk_flag === 'high' ? 'badge-red' : student.ai_risk_flag === 'medium' ? 'badge-yellow' : 'badge-green'}`}>
              {student.ai_risk_flag ?? 'low'} risk
            </span>
          </div>
        </div>
        <div className={styles.headerStats}>
          <div className={styles.statPill}>
            <span className={styles.statVal} style={{ color: student.gpa >= 3 ? 'var(--success)' : student.gpa >= 2 ? 'var(--warning)' : 'var(--danger)' }}>
              {student.gpa?.toFixed(2) ?? '—'}
            </span>
            <span className={styles.statLbl}>GPA</span>
          </div>
          <div className={styles.statPill}>
            <span className={styles.statVal}>{student.completed_courses?.length ?? 0}</span>
            <span className={styles.statLbl}>Completed</span>
          </div>
          <div className={styles.statPill}>
            <span className={styles.statVal}>{enrolledIds.length}</span>
            <span className={styles.statLbl}>Enrolled</span>
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Left: AI Panel */}
        <div className={styles.aiPanel}>
          <div className={styles.aiHeader}>
            <span className={styles.aiIcon}>🤖</span>
            <span className={styles.aiTitle}>Claude AI Advisor</span>
            <button className={`btn btn-ghost ${styles.aiRefresh}`} onClick={runAI} disabled={aiLoading}>
              {aiLoading ? '⏳' : '↻ Refresh'}
            </button>
          </div>

          {student.ai_summary ? (
            <div className={styles.aiContent}>
              <div className={styles.aiBlock}>
                <p className={styles.aiBlockLabel}>Assessment</p>
                <p className={styles.aiText}>{student.ai_summary}</p>
              </div>
              {student.ai_recommendations && (
                <div className={styles.aiBlock}>
                  <p className={styles.aiBlockLabel}>Recommended Courses</p>
                  <div className={styles.aiCourses}>
                    {student.ai_recommendations.split(',').map(c => (
                      <span key={c} className="badge badge-blue" style={{ fontSize: 12 }}>{c.trim()}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.aiEmpty}>
              <p>No AI analysis yet.</p>
              <button className="btn btn-primary" onClick={runAI} disabled={aiLoading}>
                {aiLoading ? '⏳ Analyzing...' : '✨ Run AI Analysis'}
              </button>
            </div>
          )}

          {/* Contact */}
          <div className={styles.contactBlock}>
            <p className={styles.aiBlockLabel}>Contact</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{student.email}</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>ID: {student.student_id}</p>
          </div>

          {/* Completed courses */}
          {student.completed_courses?.length > 0 && (
            <div className={styles.contactBlock}>
              <p className={styles.aiBlockLabel}>Completed Courses</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {student.completed_courses.map(c => (
                  <span key={c} className="badge badge-green" style={{ fontSize: 11 }}>{c}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Course Enrollment */}
        <div>
          <div className={styles.courseHeader}>
            <h2 className={styles.courseTitle}>Available Courses</h2>
            {enrollMsg && <span className={styles.enrollMsg}>{enrollMsg}</span>}
          </div>
          <div className={styles.courseList}>
            {courses.length === 0 ? (
              <div className={styles.noCourses}>No courses available yet.</div>
            ) : courses.map(c => {
              const isEnrolled = enrolledIds.includes(c.id)
              const isFull = c.enrolled >= c.capacity
              return (
                <div key={c.id} className={`${styles.courseCard} ${isEnrolled ? styles.enrolled : ''}`}>
                  <div className={styles.courseTop}>
                    <div>
                      <span className={styles.courseCode}>{c.code}</span>
                      <span className={styles.courseName}>{c.name}</span>
                    </div>
                    <div className={styles.courseActions}>
                      {isEnrolled ? (
                        <button className="btn btn-danger" onClick={() => drop(c.id)}>Drop</button>
                      ) : (
                        <button className="btn btn-primary" onClick={() => enroll(c.id)} disabled={isFull}>
                          {isFull ? 'Full' : 'Enroll'}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className={styles.courseMeta}>
                    <span>{c.credits} credits · {c.semester}</span>
                    <span>{c.enrolled}/{c.capacity} seats</span>
                    {c.prerequisites?.length > 0 && <span>Prereqs: {c.prerequisites.join(', ')}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

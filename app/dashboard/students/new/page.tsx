'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import styles from './page.module.css'

const PROGRAMS = ['Computer Science', 'Software Engineering', 'Business Administration', 'Data Science', 'Electrical Engineering', 'Mathematics']

export default function NewStudentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', student_id: '', email: '', phone: '',
    program: 'Computer Science', year: '1', gpa: '',
    completed_courses: '', goals: ''
  })

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // 1. Insert student into Supabase
      const completed = form.completed_courses
        ? form.completed_courses.split(',').map(s => s.trim().toUpperCase()).filter(Boolean)
        : []

      const { data: student, error: insertErr } = await supabase
        .from('students')
        .insert({
          name: form.name,
          student_id: form.student_id,
          email: form.email,
          phone: form.phone,
          program: form.program,
          year: parseInt(form.year),
          gpa: parseFloat(form.gpa) || 0,
          completed_courses: completed,
          current_courses: [],
        })
        .select()
        .single()

      if (insertErr) throw insertErr

      // 2. Call AI recommendation API
      const aiRes = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          name: form.name,
          program: form.program,
          year: parseInt(form.year),
          gpa: parseFloat(form.gpa) || 0,
          completedCourses: completed,
          goals: form.goals,
        }),
      })

      if (aiRes.ok) {
        const { recommendation } = await aiRes.json()
        await supabase.from('students').update({
          ai_summary: recommendation.summary,
          ai_recommendations: recommendation.recommended_courses.join(', '),
          ai_risk_flag: recommendation.risk_level,
        }).eq('id', student.id)
      }

      // 3. Fire webhook
      fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'student_registered', studentId: student.id, name: form.name }),
      }).catch(() => {})

      router.push(`/dashboard/students/${student.id}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <h1 className={styles.title}>Register New Student</h1>
        <p className={styles.subtitle}>After registration, Claude AI will generate course recommendations and a risk assessment automatically.</p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Personal Information</h2>
          <div className={styles.grid2}>
            <div className="form-group">
              <label className="label">Full Name *</label>
              <input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Jane Smith" />
            </div>
            <div className="form-group">
              <label className="label">Student ID *</label>
              <input required value={form.student_id} onChange={e => set('student_id', e.target.value)} placeholder="3779552" />
            </div>
            <div className="form-group">
              <label className="label">Email *</label>
              <input required type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jane@unb.ca" />
            </div>
            <div className="form-group">
              <label className="label">Phone</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="506-555-0123" />
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Academic Profile</h2>
          <div className={styles.grid3}>
            <div className="form-group">
              <label className="label">Program *</label>
              <select required value={form.program} onChange={e => set('program', e.target.value)}>
                {PROGRAMS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Year *</label>
              <select required value={form.year} onChange={e => set('year', e.target.value)}>
                {['1','2','3','4'].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Current GPA</label>
              <input type="number" min="0" max="4.3" step="0.01" value={form.gpa} onChange={e => set('gpa', e.target.value)} placeholder="3.50" />
            </div>
          </div>
          <div className="form-group">
            <label className="label">Completed Courses (comma-separated)</label>
            <input value={form.completed_courses} onChange={e => set('completed_courses', e.target.value)} placeholder="CS1083, CS2043, MATH1003" />
            <span className={styles.hint}>Enter course codes separated by commas. Used by AI for prerequisite checking.</span>
          </div>
          <div className="form-group">
            <label className="label">Academic Goals & Notes (optional)</label>
            <textarea rows={3} value={form.goals} onChange={e => set('goals', e.target.value)} placeholder="e.g. Interested in AI and machine learning. Planning to do a co-op in Year 3." />
            <span className={styles.hint}>This context helps Claude generate better recommendations.</span>
          </div>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.actions}>
          <button type="button" className="btn btn-ghost" onClick={() => router.back()}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? '⏳ Registering & Running AI...' : '✨ Register Student'}
          </button>
        </div>

        {loading && (
          <div className={styles.aiNotice}>
            <span className={styles.aiPulse}></span>
            Claude is analyzing this student&apos;s profile and generating course recommendations…
          </div>
        )}
      </form>
    </div>
  )
}

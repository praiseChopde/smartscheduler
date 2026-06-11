'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import styles from './page.module.css'

const SEMESTERS = ['Fall 2025', 'Winter 2026', 'Summer 2026', 'Fall 2026']

export default function NewCoursePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    code: '', name: '', instructor: '', credits: '3',
    semester: 'Fall 2026', capacity: '30',
    prerequisites: '', description: ''
  })
  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const prereqs = form.prerequisites
        ? form.prerequisites.split(',').map(s => s.trim().toUpperCase()).filter(Boolean)
        : []

      const { error: err } = await supabase.from('courses').insert({
        code: form.code.toUpperCase(),
        name: form.name,
        instructor: form.instructor,
        credits: parseInt(form.credits),
        semester: form.semester,
        capacity: parseInt(form.capacity),
        enrolled: 0,
        prerequisites: prereqs,
        description: form.description,
      })
      if (err) throw err
      router.push('/dashboard/courses')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <h1 className={styles.title}>Add New Course</h1>
        <p className={styles.subtitle}>Courses added here will be available for student enrollment and AI recommendations.</p>
      </div>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Course Details</h2>
          <div className={styles.grid2}>
            <div className="form-group">
              <label className="label">Course Code *</label>
              <input required value={form.code} onChange={e => set('code', e.target.value)} placeholder="CS3613" />
            </div>
            <div className="form-group">
              <label className="label">Course Name *</label>
              <input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Programming Languages" />
            </div>
            <div className="form-group">
              <label className="label">Instructor *</label>
              <input required value={form.instructor} onChange={e => set('instructor', e.target.value)} placeholder="Dr. Smith" />
            </div>
            <div className="form-group">
              <label className="label">Semester *</label>
              <select required value={form.semester} onChange={e => set('semester', e.target.value)}>
                {SEMESTERS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Credits *</label>
              <input required type="number" min="1" max="6" value={form.credits} onChange={e => set('credits', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Capacity *</label>
              <input required type="number" min="1" value={form.capacity} onChange={e => set('capacity', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="label">Prerequisites (comma-separated course codes)</label>
            <input value={form.prerequisites} onChange={e => set('prerequisites', e.target.value)} placeholder="CS1083, CS2043" />
          </div>
          <div className="form-group">
            <label className="label">Description</label>
            <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief course description for AI context..." />
          </div>
        </div>
        {error && <div className={styles.error}>{error}</div>}
        <div className={styles.actions}>
          <button type="button" className="btn btn-ghost" onClick={() => router.back()}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Adding...' : 'Add Course'}</button>
        </div>
      </form>
    </div>
  )
}

'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { Student } from '@/types'
import styles from './page.module.css'

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    supabase.from('students').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setStudents(data ?? []); setLoading(false) })
  }, [])

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.student_id.includes(search) ||
    s.program.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Students</h1>
          <p className={styles.subtitle}>{students.length} registered students</p>
        </div>
        <Link href="/dashboard/students/new" className="btn btn-primary">+ Register Student</Link>
      </div>

      <div className={styles.toolbar}>
        <input
          placeholder="Search by name, ID, or program..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={styles.search}
        />
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Program</th>
              <th>Year</th>
              <th>GPA</th>
              <th>AI Risk</th>
              <th>Enrolled In</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className={styles.empty}>Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className={styles.empty}>
                {search ? 'No students match your search.' : <>No students yet. <Link href="/dashboard/students/new">Register one →</Link></>}
              </td></tr>
            ) : filtered.map(s => (
              <tr key={s.id}>
                <td>
                  <div className={styles.studentCell}>
                    <span className={styles.studentName}>{s.name}</span>
                    <span className={styles.studentId}>{s.student_id}</span>
                  </div>
                </td>
                <td>{s.program}</td>
                <td>Year {s.year}</td>
                <td>
                  <span className={styles.gpa} style={{ color: s.gpa >= 3 ? 'var(--success)' : s.gpa >= 2 ? 'var(--warning)' : 'var(--danger)' }}>
                    {s.gpa?.toFixed(2) ?? '—'}
                  </span>
                </td>
                <td>
                  <span className={`badge ${s.ai_risk_flag === 'high' ? 'badge-red' : s.ai_risk_flag === 'medium' ? 'badge-yellow' : 'badge-green'}`}>
                    {s.ai_risk_flag ?? 'low'}
                  </span>
                </td>
                <td>{s.current_courses?.length ?? 0} courses</td>
                <td><Link href={`/dashboard/students/${s.id}`} className={styles.viewLink}>View →</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import styles from './page.module.css'

interface Stats {
  totalStudents: number
  totalCourses: number
  totalEnrollments: number
  highRiskStudents: number
}

interface RecentStudent {
  id: string
  name: string
  program: string
  ai_risk_flag: string
  created_at: string
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ totalStudents: 0, totalCourses: 0, totalEnrollments: 0, highRiskStudents: 0 })
  const [recent, setRecent] = useState<RecentStudent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ count: students }, { count: courses }, { count: enrollments }, { data: recentData }, { count: highRisk }] = await Promise.all([
        supabase.from('students').select('*', { count: 'exact', head: true }),
        supabase.from('courses').select('*', { count: 'exact', head: true }),
        supabase.from('enrollments').select('*', { count: 'exact', head: true }),
        supabase.from('students').select('id, name, program, ai_risk_flag, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('students').select('*', { count: 'exact', head: true }).eq('ai_risk_flag', 'high'),
      ])
      setStats({
        totalStudents: students ?? 0,
        totalCourses: courses ?? 0,
        totalEnrollments: enrollments ?? 0,
        highRiskStudents: highRisk ?? 0,
      })
      setRecent(recentData ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const statCards = [
    { label: 'Total Students', value: stats.totalStudents, icon: '👥', color: 'blue' },
    { label: 'Active Courses', value: stats.totalCourses, icon: '📚', color: 'purple' },
    { label: 'Enrollments', value: stats.totalEnrollments, icon: '✅', color: 'green' },
    { label: 'AI Risk Flags', value: stats.highRiskStudents, icon: '⚠️', color: 'yellow' },
  ]

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Advisor Dashboard</h1>
          <p className={styles.subtitle}>Overview of students, courses, and AI-generated insights.</p>
        </div>
        <Link href="/dashboard/students/new" className="btn btn-primary">+ Register Student</Link>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        {statCards.map(s => (
          <div key={s.label} className={`${styles.statCard} ${styles[`stat_${s.color}`]}`}>
            <div className={styles.statIcon}>{s.icon}</div>
            <div className={styles.statValue}>{loading ? '—' : s.value}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Students */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recently Registered</h2>
          <Link href="/dashboard/students" className={styles.sectionLink}>View all →</Link>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Program</th>
                <th>AI Risk</th>
                <th>Registered</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className={styles.empty}>Loading...</td></tr>
              ) : recent.length === 0 ? (
                <tr><td colSpan={5} className={styles.empty}>No students yet. <Link href="/dashboard/students/new">Register one →</Link></td></tr>
              ) : recent.map(s => (
                <tr key={s.id}>
                  <td className={styles.tdName}>{s.name}</td>
                  <td>{s.program}</td>
                  <td>
                    <span className={`badge ${s.ai_risk_flag === 'high' ? 'badge-red' : s.ai_risk_flag === 'medium' ? 'badge-yellow' : 'badge-green'}`}>
                      {s.ai_risk_flag ?? 'low'}
                    </span>
                  </td>
                  <td className={styles.tdMuted}>{new Date(s.created_at).toLocaleDateString()}</td>
                  <td><Link href={`/dashboard/students/${s.id}`} className={styles.viewLink}>View →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

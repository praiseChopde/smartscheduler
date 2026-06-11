'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { Course } from '@/types'
import styles from './page.module.css'

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('courses').select('*').order('code')
      .then(({ data }) => { setCourses(data ?? []); setLoading(false) })
  }, [])

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Courses</h1>
          <p className={styles.subtitle}>{courses.length} courses in the system</p>
        </div>
        <Link href="/dashboard/courses/new" className="btn btn-primary">+ Add Course</Link>
      </div>
      <div className={styles.grid}>
        {loading ? <p className={styles.empty}>Loading...</p>
        : courses.length === 0 ? <p className={styles.empty}>No courses yet. <Link href="/dashboard/courses/new">Add one →</Link></p>
        : courses.map(c => (
          <div key={c.id} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.code}>{c.code}</span>
              <span className={`badge ${c.enrolled >= c.capacity ? 'badge-red' : c.enrolled > c.capacity * 0.8 ? 'badge-yellow' : 'badge-green'}`}>
                {c.enrolled}/{c.capacity}
              </span>
            </div>
            <h3 className={styles.name}>{c.name}</h3>
            <p className={styles.meta}>{c.instructor} · {c.credits} credits · {c.semester}</p>
            {c.prerequisites?.length > 0 && <p className={styles.prereqs}>Prereqs: {c.prerequisites.join(', ')}</p>}
            <p className={styles.desc}>{c.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

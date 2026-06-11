import Link from 'next/link'
import styles from './layout.module.css'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.shell}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarBrand}>
          <span className={styles.brandLogo}>⬡</span>
          <span className={styles.brandName}>SmartScheduler</span>
        </div>

        <nav className={styles.sidebarNav}>
          <p className={styles.navSection}>Overview</p>
          <Link href="/dashboard" className={styles.navItem}>
            <span>📊</span> Dashboard
          </Link>

          <p className={styles.navSection}>Students</p>
          <Link href="/dashboard/students" className={styles.navItem}>
            <span>👥</span> All Students
          </Link>
          <Link href="/dashboard/students/new" className={styles.navItem}>
            <span>➕</span> Register Student
          </Link>

          <p className={styles.navSection}>Courses</p>
          <Link href="/dashboard/courses" className={styles.navItem}>
            <span>📚</span> All Courses
          </Link>
          <Link href="/dashboard/courses/new" className={styles.navItem}>
            <span>➕</span> Add Course
          </Link>
        </nav>

        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.backLink}>← Back to home</Link>
        </div>
      </aside>

      {/* Main */}
      <main className={styles.main}>{children}</main>
    </div>
  )
}

'use client'
import Link from 'next/link'
import styles from './page.module.css'

export default function Home() {
  return (
    <main className={styles.main}>
      {/* Nav */}
      <nav className={styles.nav}>
        <div className={styles.navBrand}>
          <span className={styles.navLogo}>⬡</span>
          <span className={styles.navName}>SmartScheduler</span>
        </div>
        <div className={styles.navLinks}>
          <Link href="/dashboard" className={styles.navLink}>Dashboard</Link>
          <Link href="/dashboard/students/new" className="btn btn-primary">Register Student</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>
          <span className="badge badge-blue">Powered by Claude AI</span>
        </div>
        <h1 className={styles.heroTitle}>
          Academic scheduling,<br />
          <span className={styles.heroAccent}>intelligently automated.</span>
        </h1>
        <p className={styles.heroSub}>
          SmartScheduler combines Supabase, Next.js, and the Claude API to give advisors real-time AI recommendations, prerequisite conflict detection, and student risk flags — eliminating manual scheduling work.
        </p>
        <div className={styles.heroCta}>
          <Link href="/dashboard" className="btn btn-primary">Open Dashboard →</Link>
          <Link href="/dashboard/students/new" className="btn btn-ghost">Register a Student</Link>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        {[
          {
            icon: '🤖',
            title: 'AI Course Recommendations',
            desc: 'Claude analyzes each student\'s GPA, completed courses, and program requirements to suggest the best next courses and flag scheduling conflicts.'
          },
          {
            icon: '⚡',
            title: 'Real-Time Enrollment',
            desc: 'Prerequisite checks, seat availability, and enrollment actions all run through Supabase in real time — no page reloads, no manual cross-checking.'
          },
          {
            icon: '📊',
            title: 'Advisor Dashboard',
            desc: 'A protected admin view showing all students, AI risk flags, enrollment status, and course capacity — everything an advisor needs in one place.'
          },
          {
            icon: '🔗',
            title: 'Webhook Notifications',
            desc: 'Every enrollment event fires a webhook that can pipe into Slack, n8n, or any automation platform — designed for real workflow integration.'
          },
        ].map((f) => (
          <div key={f.title} className={styles.featureCard}>
            <div className={styles.featureIcon}>{f.icon}</div>
            <h3 className={styles.featureTitle}>{f.title}</h3>
            <p className={styles.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Stack */}
      <section className={styles.stack}>
        <p className={styles.stackLabel}>Built with</p>
        <div className={styles.stackItems}>
          {['Next.js 14', 'Supabase', 'Claude API', 'TypeScript', 'Vercel', 'Webhooks'].map(t => (
            <span key={t} className={styles.stackTag}>{t}</span>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <p>Built by <strong>Praise Chopde</strong> · UNB Computer Science · <a href="https://github.com/praisechopde" target="_blank" rel="noreferrer">GitHub</a></p>
      </footer>
    </main>
  )
}

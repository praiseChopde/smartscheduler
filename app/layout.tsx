import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SmartScheduler — AI-Powered Course Advisor',
  description: 'AI-powered academic scheduling and course recommendation system built with Next.js, Supabase, and Claude AI.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

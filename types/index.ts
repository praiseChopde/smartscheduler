export interface Student {
  id: string
  name: string
  student_id: string
  email: string
  program: string
  year: number
  gpa: number
  completed_courses: string[]
  current_courses: string[]
  ai_summary?: string
  ai_recommendations?: string
  ai_risk_flag?: string
  created_at: string
}

export interface Course {
  id: string
  code: string
  name: string
  instructor: string
  credits: number
  semester: string
  prerequisites: string[]
  capacity: number
  enrolled: number
  description: string
}

export interface Enrollment {
  id: string
  student_id: string
  course_id: string
  status: 'enrolled' | 'dropped' | 'completed'
  enrolled_at: string
}

export interface AIRecommendation {
  recommended_courses: string[]
  warnings: string[]
  summary: string
  risk_level: 'low' | 'medium' | 'high'
  advice: string
}

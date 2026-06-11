-- ============================================================
-- SmartScheduler — Supabase Database Schema
-- Run this in your Supabase project SQL editor
-- ============================================================

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  student_id TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  program TEXT NOT NULL,
  year INTEGER NOT NULL DEFAULT 1,
  gpa NUMERIC(3, 2) DEFAULT 0,
  completed_courses TEXT[] DEFAULT '{}',
  current_courses TEXT[] DEFAULT '{}',
  -- AI-generated fields
  ai_summary TEXT,
  ai_recommendations TEXT,
  ai_risk_flag TEXT DEFAULT 'low' CHECK (ai_risk_flag IN ('low', 'medium', 'high')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  instructor TEXT NOT NULL,
  credits INTEGER NOT NULL DEFAULT 3,
  semester TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 30,
  enrolled INTEGER DEFAULT 0,
  prerequisites TEXT[] DEFAULT '{}',
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enrollments table (join table with status)
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'dropped', 'completed')),
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, course_id)
);

-- ============================================================
-- Row Level Security (RLS)
-- For demo/co-op purposes, enable public read/write.
-- In production, restrict based on auth roles.
-- ============================================================
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anon key (demo mode)
CREATE POLICY "Allow all on students" ON students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on courses" ON courses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on enrollments" ON enrollments FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- Seed Data — Sample courses to test with
-- ============================================================
INSERT INTO courses (code, name, instructor, credits, semester, capacity, prerequisites, description) VALUES
  ('CS1083', 'Intro to Programming II (Java)', 'Dr. Saha', 3, 'Fall 2026', 35, '{}', 'Object-oriented programming with Java. Covers inheritance, polymorphism, and data structures.'),
  ('CS2043', 'Software Engineering', 'Dr. Wilson', 3, 'Fall 2026', 30, '{"CS1083"}', 'Software development lifecycle, design patterns, testing methodologies, and version control.'),
  ('CS2263', 'Systems Programming', 'Dr. Ahmed', 3, 'Fall 2026', 28, '{"CS1083"}', 'Low-level programming in C. Memory management, processes, and operating system interfaces.'),
  ('CS3613', 'Programming Languages', 'Dr. Park', 3, 'Winter 2026', 25, '{"CS2043"}', 'Comparative study of programming language paradigms: functional, logic, and imperative.'),
  ('CS3383', 'Data Structures & Algorithms', 'Dr. Chen', 3, 'Winter 2026', 30, '{"CS1083", "MATH1003"}', 'Algorithm design, complexity analysis, trees, graphs, sorting, and dynamic programming.'),
  ('CS4613', 'Artificial Intelligence', 'Dr. Nguyen', 3, 'Winter 2026', 25, '{"CS3383"}', 'Search, constraint satisfaction, machine learning, and neural networks.'),
  ('MATH1003', 'Calculus I', 'Dr. Brown', 3, 'Fall 2026', 40, '{}', 'Limits, derivatives, integrals, and the fundamental theorem of calculus.'),
  ('MATH2213', 'Discrete Mathematics', 'Dr. Garcia', 3, 'Fall 2026', 35, '{"MATH1003"}', 'Sets, logic, proof techniques, graph theory, and combinatorics for computer scientists.')
ON CONFLICT (code) DO NOTHING;

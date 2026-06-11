# Architecture — SmartScheduler

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Landing     │  │  Dashboard   │  │  Student Profile │  │
│  │  page.tsx    │  │  page.tsx    │  │  [id]/page.tsx   │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────┬───────────────────────────────────────┘
                      │ Next.js App Router
┌─────────────────────▼───────────────────────────────────────┐
│                    API ROUTES (Edge)                        │
│                                                             │
│  POST /api/recommend          POST /api/enroll              │
│  ┌──────────────────────┐    ┌──────────────────────────┐   │
│  │ 1. Fetch courses      │    │ 1. Check capacity        │   │
│  │    from Supabase      │    │ 2. Validate prereqs      │   │
│  │ 2. Build Claude       │    │ 3. Insert enrollment     │   │
│  │    prompt             │    │ 4. Update enrolled count │   │
│  │ 3. Parse JSON resp    │    │ 5. Fire webhook →        │   │
│  │ 4. Return to client   │    │    n8n / Slack / Discord │   │
│  └──────────────────────┘    └──────────────────────────┘   │
└──────────┬──────────────────────────┬───────────────────────┘
           │                          │
┌──────────▼──────┐        ┌──────────▼──────────────────────┐
│  Anthropic API  │        │         Supabase                 │
│                 │        │                                  │
│  claude-sonnet  │        │  students    courses             │
│  -4-20250514    │        │  enrollments                     │
│                 │        │                                  │
│  Returns:       │        │  Auth: anon key (demo)           │
│  - summary      │        │  RLS: enabled                    │
│  - courses[]    │        │  Realtime: available             │
│  - risk_level   │        │                                  │
│  - warnings[]   │        └──────────────────────────────────┘
│  - advice       │
└─────────────────┘

Deployment: Vercel (Next.js) + Supabase cloud
```

## Data Flow: Student Registration

```
1. User fills registration form (name, program, GPA, completed courses)
        ↓
2. POST to Supabase → students table (INSERT)
        ↓
3. POST /api/recommend → Claude API
   - Fetches available courses from Supabase
   - Sends student profile + course list to Claude
   - Claude returns structured JSON recommendation
        ↓
4. PATCH Supabase students → ai_summary, ai_recommendations, ai_risk_flag
        ↓
5. Fire webhook (async, non-blocking) → external systems
        ↓
6. Redirect to student profile page
```

## Data Flow: Course Enrollment

```
1. Student clicks "Enroll" on a course
        ↓
2. POST /api/enroll { action: 'enroll', studentId, courseId }
        ↓
3. Check: course capacity (enrolled < capacity)?
   Check: prerequisites (student.completed_courses ⊇ course.prerequisites)?
        ↓
4. INSERT enrollments row
   UPDATE courses.enrolled + 1
        ↓
5. Fire webhook → external automation (n8n, Slack, etc.)
        ↓
6. UI updates enrollment state optimistically
```

## Key Design Decisions

**Why Supabase?**
Supabase provides Postgres with a REST API, real-time subscriptions, auth, and storage out of the box. No separate backend server needed — the Next.js API routes call Supabase directly using the JS client.

**Why Claude for recommendations?**
Rule-based prerequisite checking is simple. But generating a natural-language summary of a student's academic standing, flagging risk, and suggesting courses based on program + GPA requires reasoning that LLMs do well. Claude handles the nuanced cases (e.g. "GPA is 2.1 but they've completed all prereqs — medium risk, not high").

**Why webhooks?**
The webhook pattern makes this system composable. Connect it to n8n, Slack, Power Automate, or any other automation platform without changing the core app. This mirrors real enterprise integration patterns.

**Why Next.js App Router?**
Server components + API routes in one project, deployable to Vercel in one click.

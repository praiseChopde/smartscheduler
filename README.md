# SmartScheduler — AI-Powered Academic Advisor

> A full-stack web application that replaces manual academic scheduling with AI-driven course recommendations, real-time prerequisite checking, and automated advisor workflows.

**Live demo:** [smartscheduler.vercel.app](https://smartscheduler.vercel.app) *(deploy yours and update this link)*

---

## The Problem

University advisors spend significant time manually cross-referencing student transcripts, checking prerequisite chains, and generating scheduling recommendations — work that is repetitive, error-prone, and doesn't scale.

## The Solution

SmartScheduler connects student academic data (GPA, completed courses, program requirements) to the Claude AI API to generate personalized course recommendations, prerequisite conflict warnings, and risk flags — automatically, on every registration.

---

## Features

- **AI Course Recommendations** — Claude analyzes each student's profile and recommends next courses, flags scheduling conflicts, and assesses academic risk
- **Real-Time Enrollment** — prerequisite validation and seat capacity checks via Supabase
- **Advisor Dashboard** — protected view of all students with AI risk flags and enrollment status
- **Webhook Integration** — every enrollment event fires a webhook, ready to connect to n8n, Slack, Power Automate, or any automation platform
- **Audit Trail** — all enrollment actions logged with timestamps

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript |
| Backend | Next.js API Routes (Edge) |
| Database | Supabase (Postgres + REST + RLS) |
| AI | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| Deployment | Vercel |
| Automation | Webhook passthrough (n8n / Slack / Power Automate compatible) |

---

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/yourusername/smartscheduler
cd smartscheduler
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run [`supabase-schema.sql`](./supabase-schema.sql)
3. Copy your project URL and anon key from **Settings → API**

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Deploy to Vercel

```bash
npx vercel
```

Add the same environment variables in the Vercel dashboard under **Settings → Environment Variables**.

---

## Project Structure

```
smartscheduler/
├── app/
│   ├── api/
│   │   ├── recommend/route.ts    ← Claude AI recommendation endpoint
│   │   └── enroll/route.ts       ← Enrollment + webhook firing
│   ├── dashboard/
│   │   ├── students/
│   │   │   ├── page.tsx          ← Student list
│   │   │   ├── new/page.tsx      ← Registration form
│   │   │   └── [id]/page.tsx     ← Student profile + AI panel
│   │   └── courses/
│   │       ├── page.tsx          ← Course catalog
│   │       └── new/page.tsx      ← Add course
│   └── page.tsx                  ← Landing page
├── lib/supabase.ts               ← Supabase client
├── types/index.ts                ← TypeScript interfaces
├── supabase-schema.sql           ← Database schema + seed data
├── ARCHITECTURE.md               ← System design docs
└── CLAUDE.md                     ← AI-assisted dev log
```

---

## AI Integration Details

The Claude API is called at two points:

**On student registration** (`/api/recommend`):
- Fetches all available courses from Supabase
- Sends student profile + course catalog to Claude with a structured prompt
- Claude returns: `summary`, `recommended_courses[]`, `warnings[]`, `risk_level`, `advice`
- Results stored back to Supabase and displayed on the student profile

**On-demand refresh** (student profile page):
- Advisor can re-run AI analysis at any time as the student's profile changes

---

## Webhook Integration

Every enrollment event fires to `WEBHOOK_URL` (if configured):

```json
{
  "event": "enrolled",
  "timestamp": "2026-06-11T14:32:00Z",
  "studentId": "uuid",
  "courseId": "uuid"
}
```

Connect this to:
- **n8n** — trigger workflows on enrollment events
- **Slack** — notify advisors of high-risk student enrollments
- **Power Automate** — update SharePoint lists or send Teams notifications
- **Any webhook receiver** — composable by design

---

## Evolution from Java Project

This project is a web reimagining of a Java OOP course scheduler (CS1083, UNB). The original Java app demonstrated inheritance, polymorphism, and collections. This version:

| Java App | SmartScheduler |
|---|---|
| JavaFX desktop GUI | Next.js web app |
| ArrayList in memory | Supabase Postgres |
| Rule-based logic | Claude AI recommendations |
| Print to console | Webhook notifications |
| Local `.txt` log | Cloud database audit trail |

---

## AI-Assisted Development

This project was built using Claude Code. See [`CLAUDE.md`](./CLAUDE.md) for a full log of how AI tools were used throughout development — from architecture design to edge case review.

---

## Author

**Praise Chopde** — Computer Science, University of New Brunswick  
[GitHub](https://github.com/yourusername) · [LinkedIn](https://linkedin.com/in/yourprofile)

# CLAUDE.md — AI-Assisted Development Log

This file documents how Claude Code and the Claude API were used throughout the development of SmartScheduler. This is part of the AI-Assisted Dev Showcase angle of this project.

---

## How Claude Code Was Used

### Discovery & Requirements
- Used Claude to translate the original Java OOP course scheduler (CS1083 assignment) into a modern web architecture brief
- Prompt: *"I have a Java JavaFX course scheduling app. Help me redesign this as a Next.js + Supabase web application with an AI layer."*
- Claude helped identify which Java classes mapped to which Supabase tables

### Architecture Design
- Asked Claude to recommend the API route structure for enrollment with prerequisite checking
- Claude suggested the webhook passthrough pattern in `/api/enroll/route.ts` so the same endpoint handles both internal actions and external notification delivery

### AI Integration Layer
- Worked with Claude to design the prompt in `/app/api/recommend/route.ts`
- Iterated on the structured JSON output format — Claude suggested adding `risk_level` and `warnings` as separate fields for dashboard display
- Prompt engineering approach: asked Claude to explain its reasoning for each recommendation field

### Database Schema
- Asked Claude to generate the Supabase SQL schema from the TypeScript types in `/types/index.ts`
- Claude caught a missing `UNIQUE(student_id, course_id)` constraint on the enrollments table

### Code Review
- Used Claude to review the enrollment logic for edge cases: full courses, missing prerequisites, duplicate enrollments
- Claude identified that `enrolled` count could go negative on drops — added `Math.max(0, ...)` guard

---

## Prompts That Worked Well

```
"Write a Next.js API route that:
1. Accepts a student profile as JSON
2. Fetches available courses from Supabase
3. Calls the Claude API with a structured prompt
4. Returns a JSON recommendation object with: summary, recommended_courses[], warnings[], risk_level, advice
Handle errors gracefully and always return a fallback recommendation."
```

```
"Review this enrollment API route for edge cases. 
The route should: check course capacity, validate prerequisites against completed_courses[], insert enrollment, update enrolled count.
What could go wrong?"
```

---

## What I Learned

- Structured output prompting (asking Claude to return strict JSON) is more reliable when you include an explicit schema in the prompt
- Breaking complex prompts into numbered requirements reduces hallucination
- Claude Code is most useful for: boilerplate generation, catching edge cases, and translating between data formats
- The feedback loop of build → test → ask Claude to fix → test again is 3-4x faster than searching documentation

---

## Files Generated With AI Assistance

| File | AI Role |
|---|---|
| `app/api/recommend/route.ts` | Designed prompt + response parsing together |
| `supabase-schema.sql` | Generated from TypeScript types |
| `types/index.ts` | Refined field names and constraints |
| `app/api/enroll/route.ts` | Edge case review and webhook pattern |
| `ARCHITECTURE.md` | Diagram and explanation |

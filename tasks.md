# tasks.md — Atomic Task Decomposition & Implementation Checklist

## Sprint 1: Project Scaffolding, Tooling & Database Core

- [x] **Task 1.1: Initialize Next.js 14 Fullstack Workspace**
  - **Target Files:** `package.json`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `.env.example`, `.gitignore`
  - **Implementation Details:** Initialize Next.js 14.2.5 App Router with TypeScript 5.5, Tailwind CSS 3.4, Lucide React, Radix UI primitives, and Framer Motion. Configure absolute import aliases (`@/*`).
  - **Verification Command:** `npm run build && npx tsc --noEmit`

- [x] **Task 1.2: Prisma ORM Integration & Schema Migration**
  - **Target Files:** `prisma/schema.prisma`, `src/lib/db.ts`
  - **Implementation Details:** Implement the complete PostgreSQL schema (Users, DailyTasks, Goals, Skills, SkillMilestones, Courses, CourseObjectives, CourseResources, ScratchNotes). Create a cached Prisma Client singleton instance in `src/lib/db.ts`.
  - **Verification Command:** `npx prisma validate && npx prisma format`

- [x] **Task 1.3: Database Seeding Engine**
  - **Target Files:** `prisma/seed.ts`, `package.json`
  - **Implementation Details:** Write deterministic mock data seeder populating test user (`alex.builder@planner-os.io`), courses, skills tree nodes, macro goals, overdue tasks, and dated scratchpad notes.
  - **Verification Command:** `npx prisma db seed`

- [x] **Task 1.4: NextAuth.js (Auth.js v5) Authentication Core**
  - **Target Files:** `src/lib/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`, `src/middleware.ts`
  - **Implementation Details:** Implement JWT stateless authentication strategy, Argon2id/Bcrypt credential validation, session callbacks exposing `user.id`, and route middleware protecting `/home`, `/academics`, and `/skills`.
  - **Verification Command:** `npx tsc --noEmit`

---

## Sprint 2: Global Shell, Navigation Rail & Scrapbook Core

- [x] **Task 2.1: App Layout Shell & Persistent Left Navigation Rail**
  - **Target Files:** `src/app/(dashboard)/layout.tsx`, `src/components/common/NavigationRail.tsx`
  - **Implementation Details:** Build persistent responsive left sidebar navigation with routes (`/home`, `/academics`, `/skills`), user profile avatar, and real-time sync status badge.
  - **Verification Command:** `npm run lint`

- [x] **Task 2.2: Zustand Scratchpad Store & Ambient Drawer Component**
  - **Target Files:** `src/stores/useScratchpadStore.ts`, `src/components/common/Scratchpad.tsx`
  - **Implementation Details:** Build collapsible floating bottom-right scratchpad overlay (`z-index: 50`) with Markdown text area, debounced (500ms) autosave hook, and local cache fallback.
  - **Verification Command:** `npx tsc --noEmit`

- [x] **Task 2.3: Scratchpad API & Promotion to Task Engine**
  - **Target Files:** `src/app/api/scratchpad/route.ts`, `src/app/api/scratchpad/promote/route.ts`, `src/components/common/PromoteTaskModal.tsx`
  - **Implementation Details:** Implement `GET`/`PUT` endpoints for daily dated notes, and `POST /api/scratchpad/promote` endpoint to parse highlighted text and instantiate new `DailyTask` records.
  - **Verification Command:** `curl -s -X GET http://localhost:3000/api/scratchpad`

---

## Sprint 3: Home Hub — Telemetry Graph & Execution Engine

- [x] **Task 3.1: Daily Tasks API with Filtering & Midnight Rollover Engine**
  - **Target Files:** `src/app/api/tasks/route.ts`, `src/app/api/tasks/[taskId]/route.ts`, `src/app/api/tasks/rollover/route.ts`
  - **Implementation Details:** Create CRUD route handlers for tasks with Zod validation. Implement `POST /api/tasks/rollover` cron handler migrating overdue uncompleted tasks with `isOverdue: true` and `priority: HIGH`.
  - **Verification Command:** `npx tsc --noEmit`

- [x] **Task 3.2: Dynamic Daily Completion Radial/Bar Graph Component**
  - **Target Files:** `src/components/home/CompletionGraph.tsx`, `src/lib/scoring.ts`
  - **Implementation Details:** Implement mathematical scoring calculation ($P_d = \frac{\sum W(T_i)}{N} \times 100$) where `NOT_STARTED=0`, `IN_PROGRESS=0.5`, `COMPLETED=1.0`. Animate graph transitions with Framer Motion without SSR hydration mismatches (`{ ssr: false }`).
  - **Verification Command:** `npx tsc --noEmit`

- [x] **Task 3.3: Vertical Daily Task Execution List with Crimson Urgency UI**
  - **Target Files:** `src/components/home/DailyTaskList.tsx`, `src/components/home/TaskCard.tsx`, `src/hooks/useTasks.ts`
  - **Implementation Details:** Build vertical task column with optimistic status toggling (`NOT_STARTED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `COMPLETED`). Render overdue rolled-over tasks in prioritized crimson styling (`bg-red-500/10 border-red-500 text-red-600`).
  - **Verification Command:** `npx tsc --noEmit`

- [x] **Task 3.4: Macro Goals Matrix (Weekly & Monthly Roll-ups)**
  - **Target Files:** `src/app/api/goals/route.ts`, `src/components/home/MacroGoalsGrid.tsx`, `src/components/home/GoalCard.tsx`
  - **Implementation Details:** Render lower-left dashboard pane tracking aggregated hours and standalone goals with real-time recalculation upon daily task completion.
  - **Verification Command:** `npx tsc --noEmit`

---

## Sprint 4: Academics Workspace & Secure Resource Vault

- [x] **Task 4.1: Academic Courses API & Overview Grid**
  - **Target Files:** `src/app/api/academics/courses/route.ts`, `src/app/(dashboard)/academics/page.tsx`, `src/components/academics/CourseCard.tsx`
  - **Implementation Details:** Implement course creation and list grid showing active courses, target grades, and completion metrics.
  - **Verification Command:** `npx tsc --noEmit`

- [x] **Task 4.2: Course Deep-Dive Workspace (`/academics/:courseId`)**
  - **Target Files:** `src/app/(dashboard)/academics/[courseId]/page.tsx`, `src/components/academics/CourseObjectives.tsx`, `src/components/academics/NotesEditor.tsx`
  - **Implementation Details:** Build dedicated course view displaying course objectives checklist, target exam dates, and a Markdown note editor with DOMPurify sanitization.
  - **Verification Command:** `npx tsc --noEmit`

- [x] **Task 4.3: Secure S3 Pre-Signed Upload & 25MB Resource Dropzone**
  - **Target Files:** `src/lib/s3.ts`, `src/app/api/academics/upload-url/route.ts`, `src/components/academics/ResourceVault.tsx`, `src/components/common/FileDropzone.tsx`
  - **Implementation Details:** Implement pre-signed URL generator with strict 25MB (`26,214,400 bytes`) limit, MIME whitelisting, and dropzone UI with client-side validation and direct upload progress indicator.
  - **Verification Command:** `npx tsc --noEmit`

---

## Sprint 5: Skills Progression Matrix & Bidirectional Sync

- [x] **Task 5.1: Skills Tree API & Milestone Node Mutations**
  - **Target Files:** `src/app/api/skills/route.ts`, `src/app/api/skills/milestones/route.ts`, `src/hooks/useSkillsSync.ts`
  - **Implementation Details:** Build endpoints to fetch skill trees and update milestone completion states inside an ACID transaction syncing linked DailyTasks.
  - **Verification Command:** `npx tsc --noEmit`

- [x] **Task 5.2: Serpentine Node-Path Visual Skill Tree Canvas**
  - **Target Files:** `src/app/(dashboard)/skills/page.tsx`, `src/components/skills/SkillTreeCanvas.tsx`, `src/components/skills/MilestoneNode.tsx`
  - **Implementation Details:** Render interactive SVG serpentine roadmap matching wireframe (`Skills.png`), connecting sequential nodes with visual progression lines and status indicators (`LOCKED`, `IN_PROGRESS`, `MASTERED`).
  - **Verification Command:** `npx tsc --noEmit`

---

## Sprint 6: End-to-End Hardening & Build Verification

- [x] **Task 6.1: Security & Edge Case Hardening**
  - **Target Files:** `src/lib/rate-limit.ts`, `src/middleware.ts`
  - **Implementation Details:** Enforce rate-limiting on auth and upload endpoints. Verify timezone-aware date parsing across client and server.
  - **Verification Command:** `npm audit --audit-level=high`

- [x] **Task 6.2: Full Pipeline Production Build Verification**
  - **Target Files:** Entire repository
  - **Implementation Details:** Run full TypeScript validation, ESLint checks, Next.js production build, and database seed verification.
  - **Verification Command:** `npx prisma validate && npx tsc --noEmit && npm run lint && npm run build`
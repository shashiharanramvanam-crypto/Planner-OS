# skills.md — Tech Stack, Architectural Patterns & Project Structure

## 1. Technology Stack Matrix

| Layer | Technology | Exact Version | Purpose / Justification |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | `14.2.5` | Unified React fullstack framework, SSR, RSC, and Route Handlers |
| **Language** | TypeScript | `5.5.3` | Strict static typing, AST verification, and zero `any` allowance |
| **Database** | PostgreSQL | `16.x` | Relational integrity, ACID transactions, indexable date/milestone joins |
| **ORM** | Prisma ORM | `5.17.0` | Deterministic schema migrations, type-safe query generation |
| **Auth** | Auth.js (NextAuth) | `5.0.0-beta.19` | Session handling, OAuth/Credentials auth, JWT token rotation |
| **Client State** | Zustand | `4.5.4` | Lightweight state machine for ambient scratchpad & modal controls |
| **Server State** | TanStack Query | `5.51.9` | Optimistic mutations, cache invalidation, live polling fallback |
| **UI Primitives** | Radix UI | Latest | Accessible unstyled primitives (Dialog, Dropdown, Tooltip, Slider) |
| **Styling** | Tailwind CSS | `3.4.7` | Utility-first design tokens matching wireframe crimson alert styles |
| **Icons & Motion** | Lucide + Framer Motion | `0.395.0` / `11.3.8` | UI icon set and smooth SVG node-tree / completion graph animations |
| **Object Storage** | `@aws-sdk/client-s3` | `3.614.0` | S3-compatible pre-signed upload URLs for 25MB resource vaults |
| **Validation** | Zod | `3.23.8` | Runtime schema validation across all API boundaries |

---

## 2. Directory Tree Structure

```text
planner-os/
├── prisma/
│   ├── schema.prisma              # Database schema definition
│   └── migrations/                # Versioned SQL migrations
├── public/
│   └── assets/                    # Static brand assets and icons
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx     # Login view
│   │   │   └── register/page.tsx  # Registration view
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx         # Persistent shell (Nav Rail + Scratchpad)
│   │   │   ├── home/
│   │   │   │   └── page.tsx       # Split-pane Command Center (Graph + Tasks + Goals)
│   │   │   ├── academics/
│   │   │   │   ├── page.tsx       # Course grid view
│   │   │   │   └── [courseId]/
│   │   │   │       └── page.tsx   # Course workspace (Notes, Goals, Vault)
│   │   │   └── skills/
│   │   │       └── page.tsx       # Node-path skill progression tree
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── tasks/
│   │       │   ├── route.ts       # GET/POST daily tasks
│   │       │   ├── [taskId]/route.ts
│   │       │   └── rollover/route.ts # Cron endpoint for 00:00 rollover
│   │       ├── goals/route.ts     # Weekly/Monthly aggregate goals
│   │       ├── skills/
│   │       │   ├── route.ts
│   │       │   └── milestones/route.ts
│   │       ├── academics/
│   │       │   ├── courses/route.ts
│   │       │   └── upload-url/route.ts # Pre-signed S3 URL generator (25MB limit)
│   │       └── scratchpad/
│   │           ├── route.ts       # Daily autosave scratchpad
│   │           └── promote/route.ts # Scratchpad to Task converter
│   ├── components/
│   │   ├── common/
│   │   │   ├── NavigationRail.tsx # Left-hand persistent navigation
│   │   │   ├── Scratchpad.tsx     # Floating bottom-right scratchpad drawer
│   │   │   └── FileDropzone.tsx   # Pre-signed dropzone with 25MB client check
│   │   ├── home/
│   │   │   ├── CompletionGraph.tsx# Real-time weighted radial/bar graph
│   │   │   ├── DailyTaskList.tsx  # Task list with crimson overdue badges
│   │   │   └── MacroGoalsGrid.tsx # Weekly/Monthly progress cards
│   │   ├── skills/
│   │   │   ├── SkillTreeCanvas.tsx# Node-path visual serpentine renderer
│   │   │   └── MilestoneNode.tsx  # Node checkpoint with status toggles
│   │   └── academics/
│   │       ├── CourseCard.tsx
│   │       ├── NotesEditor.tsx    # Markdown course syllabus/lecture notes
│   │       └── ResourceVault.tsx  # Downloadable course resources
│   ├── hooks/
│   │   ├── useTasks.ts            # Optimistic task queries and mutations
│   │   ├── useScratchpad.ts       # Debounced local/remote autosave hook
│   │   └── useSkillsSync.ts       # Bidirectional skill-task sync hook
│   ├── lib/
│   │   ├── auth.ts                # NextAuth session configuration
│   │   ├── db.ts                  # Prisma Client singleton
│   │   ├── s3.ts                  # S3 client and presigned URL helpers
│   │   └── utils.ts               # Math scoring and class merger (cn)
│   ├── stores/
│   │   └── useScratchpadStore.ts  # Zustand store for floating drawer state
│   └── types/
│       ├── index.ts               # Global TypeScript models
│       └── api.ts                 # Request/Response DTO contracts
├── .env.example
├── next.config.mjs
├── package.json
├── tailwind.config.ts
└── tsconfig.json

[User Checks Milestone in /skills]
           │
           ▼
[TanStack Query Mutation: patchMilestone(id, COMPLETED)]
           │
           ▼
[API Route: /api/skills/milestones] (Prisma Transaction)
   ├── 1. Updates Milestone status -> COMPLETED
   ├── 2. Queries linked DailyTasks -> updates status to COMPLETED
   └── 3. Re-calculates Weekly/Monthly Goal Roll-ups
           │
           ▼
[Response 200 OK: Invalidate ['tasks', 'goals', 'skills'] Query Keys]
           │
           ▼
[UI re-renders Home Completion Graph + Macro Progress in Real-Time]
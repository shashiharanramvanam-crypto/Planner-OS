# 🧭 Planner OS

<div align="center">

![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?style=for-the-badge&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Prisma](https://img.shields.io/badge/Prisma-5.17-2D3748?style=for-the-badge&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql)
![NextAuth.js](https://img.shields.io/badge/NextAuth.js-v5_Beta-purple?style=for-the-badge&logo=auth0)

**A unified personal productivity and academic operating system designed for engineering students and high-output builders.**

[Features](#-key-features) • [Screenshots](#-screenshots) • [Quick Start](#-quick-start-guide) • [Configuration](#-configuration--environment-variables) • [Demo Login](#-demo-credentials) • [Docker](#-docker-setup)

</div>

---

## 📖 Overview

**Planner OS** bridges micro-level execution (daily time-blocked tasks, visual skill milestone roadmaps, academic course vaults) with macro-level visibility (weekly and monthly goal progress). 

Built with **Next.js 14 App Router**, **Prisma ORM**, **Tailwind CSS**, and **PostgreSQL**, Planner OS delivers an ultra-fast split-pane command center, dynamic weighted completion scoring, automated midnight task rollovers, and a persistent ambient scrapbook drawer accessible anywhere across the application.

---

## 📸 Screenshots

<div align="center">

### ⚡ Split-Pane Command Center & Execution Engine
![Planner OS Homepage](./Homepage.png)

### 🎓 Academic Workspaces & Resource Vault
![Academics Workspace](./Acadmics.png)

### 🌲 Visual Skill Milestone Canvas
![Skills Roadmap](./Skills.png)

</div>

---

## ✨ Key Features

- **⚡ Split-Pane Command Center (`/home`)**:
  - Real-time weighted daily task completion graph with instant animation recalculation.
  - Granular task statuses (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`), priority tags, and time blocks.
  - Weekly and monthly goal roll-up matrix tracking aggregate execution hours and milestone checkpoints.

- **🌙 Midnight Rollover Engine**:
  - Automatic escalation of unfinished tasks at `00:00:00` into high-urgency tasks with visual crimson-red badges.

- **🌲 Visual Skill Roadmap Matrix (`/skills`)**:
  - Interactive node-based milestone trees (Locked, In-Progress, Mastered).
  - Bidirectional task synchronization — completing skill nodes fulfills linked daily tasks.

- **🎓 Academics Workspace (`/academics`)**:
  - Course-specific hubs with deadline checklists, embedded Markdown lecture notes, and syllabus tracking.
  - Integrated **Resource Vault** supporting file uploads (PDF, DOCX, ZIP $\le 25\text{MB}$) backed by S3/R2 storage.

- **📝 Global Ambient Scrapbook**:
  - Floating bottom-right markdown scratchpad with debounced autosave across all views.
  - One-click **"Convert to Task"** promotion from notes to scheduled daily tasks.

- **🔒 Robust Security & Authentication**:
  - Powered by **Auth.js v5 (NextAuth)** with salted bcrypt password hashing and protected server actions.

---

## 🏗️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, Server Components & Actions)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Styling & UI**: [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/), [Framer Motion](https://www.framer.com/motion/), [Lucide React](https://lucide.dev/)
- **Database & ORM**: [PostgreSQL](https://www.postgresql.org/), [Prisma ORM](https://www.prisma.io/)
- **State Management & Data Fetching**: [Zustand](https://zustand-demo.pmnd.rs/), [TanStack React Query](https://tanstack.com/query/latest)
- **Authentication**: [NextAuth.js v5](https://authjs.dev/)
- **Object Storage**: [AWS SDK for JavaScript v3](https://aws.amazon.com/sdk-for-javascript/) (S3 / Cloudflare R2 / MinIO compatible)

---

## 🚀 Quick Start Guide

Follow these steps to set up and run Planner OS on your local machine.

### 1. Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18.17+ or v20.x recommended)
- [npm](https://www.npmjs.com/) (v9+) or `pnpm` / `yarn`
- [PostgreSQL](https://www.postgresql.org/) (v14+) running locally or a cloud database (e.g. [Supabase](https://supabase.com/), [Neon](https://neon.tech/))

---

### 2. Clone the Repository

```bash
git clone https://github.com/your-username/planner-os.git
cd planner-os
```

---

### 3. Install Dependencies

```bash
npm install
```

---

### 4. Configure Environment Variables

Create your local `.env` file from the provided template:

```bash
cp .env.example .env
```

Open `.env` and fill in your configuration:

```env
# Database Configuration (PostgreSQL)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/planner_os?schema=public"

# NextAuth.js (Auth.js v5) Configuration
# Generate a secret via: openssl rand -base64 32
AUTH_SECRET="your_generated_32_char_secret_key_here"
NEXTAUTH_URL="http://localhost:3000"

# Service Cron Secret (Midnight Task Rollover API)
CRON_SECRET="your_high_entropy_cron_secret_token"

# S3 / Cloud Storage Vault Configuration (25MB Limit)
AWS_REGION="auto"
S3_ENDPOINT="http://localhost:9000"
S3_BUCKET_NAME="planner-os-vault"
S3_ACCESS_KEY_ID="your_access_key"
S3_SECRET_ACCESS_KEY="your_secret_key"
NEXT_PUBLIC_CDN_URL="http://localhost:3000/cdn"
```

---

### 5. Setup Database & Seed Initial Data

Run the Prisma commands to generate the client, push schema tables, and populate seed demo data:

```bash
# Generate Prisma Client
npx prisma generate

# Push database schema
npx prisma db push

# Seed demo user, courses, skills, goals, and tasks
npx prisma db seed
```

---

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Demo Credentials

After running `npx prisma db seed`, you can instantly log in using the pre-configured demo account:

| Field | Value |
| :--- | :--- |
| **Email** | `alex.builder@planner-os.io` |
| **Password** | `Password123!` |

---

## ⚙️ Configuration & Environment Variables

| Variable | Description | Required | Example |
| :--- | :--- | :---: | :--- |
| `DATABASE_URL` | PostgreSQL connection string | **Yes** | `postgresql://user:pass@localhost:5432/planner_os` |
| `AUTH_SECRET` | Secret key used to encrypt Auth.js session tokens | **Yes** | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Canonical URL of the application | **Yes** | `http://localhost:3000` |
| `CRON_SECRET` | Secret token for securing the `/api/cron/rollover` endpoint | **Yes** | `a7067ad24b4e0f344bd...` |
| `AWS_REGION` | AWS S3 or Cloudflare R2 bucket region | Optional | `auto` or `us-east-1` |
| `S3_ENDPOINT` | Custom endpoint for S3-compatible providers | Optional | `https://<account_id>.r2.cloudflarestorage.com` |
| `S3_BUCKET_NAME` | Storage bucket name for course vaults | Optional | `planner-os-vault` |
| `S3_ACCESS_KEY_ID` | Access key for S3/R2 storage | Optional | `your_access_key_id` |
| `S3_SECRET_ACCESS_KEY` | Secret access key for S3/R2 storage | Optional | `your_secret_key` |
| `NEXT_PUBLIC_CDN_URL` | Public CDN base URL for downloading course files | Optional | `https://cdn.planner-os.com` |

---

## 🐳 Docker Setup

You can also run Planner OS and a PostgreSQL database using Docker:

### Run with Docker Compose
```bash
docker compose up -d --build
```

This will launch:
- **Planner OS Application** on [http://localhost:3000](http://localhost:3000)
- **PostgreSQL Database** on port `5432`

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the development server with Hot Module Replacement |
| `npm run build` | Builds the optimized production application |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint to check for code quality and errors |
| `npx prisma studio` | Opens the Prisma visual database management GUI |
| `npx prisma db push` | Pushes the Prisma schema state directly to the database |
| `npx prisma db seed` | Executes `prisma/seed.ts` to populate mock data |

---

## 📁 Project Structure

```text
planner-os/
├── prisma/
│   ├── schema.prisma       # Database models & relationships
│   └── seed.ts             # Deterministic mock data seed script
├── public/                 # Static assets & icons
├── src/
│   ├── app/
│   │   ├── (auth)/         # Login & authentication routes
│   │   ├── (dashboard)/
│   │   │   ├── home/       # Split-pane command center & task list
│   │   │   ├── academics/  # Course vaults, notes & deadlines
│   │   │   └── skills/     # Visual milestone node canvas
│   │   ├── api/            # API endpoints (auth, health, cron, vault)
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Landing / redirect page
│   ├── components/         # Reusable UI widgets, cards & modals
│   ├── hooks/              # Custom React hooks (telemetry, query, debounce)
│   ├── lib/                # Database client, auth configs, S3 storage client
│   ├── stores/             # Zustand global state stores (scrapbook, tasks)
│   └── types/              # TypeScript definitions & schemas
├── .env.example            # Environment variables template
├── next.config.mjs         # Next.js build configuration
├── tailwind.config.ts      # Tailwind CSS design tokens
└── tsconfig.json           # TypeScript configuration
```

---

## 🛡️ Security Guidelines

- **Never commit `.env`**: Always ensure `.env` is listed in `.gitignore`. Use `.env.example` to provide configuration templates.
- **Generate Strong Secrets**: Generate random 32-byte strings for `AUTH_SECRET` and `CRON_SECRET`.
- **File Upload Guard**: Course vault uploads are strictly validated and constrained to $\le 25\text{MB}$ with mime-type checking.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

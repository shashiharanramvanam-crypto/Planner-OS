***

```markdown
# schema.md — Complete Database Schema, TypeScript Interfaces & API Contracts

## 1. Prisma Database Schema (`prisma/schema.prisma`)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum TaskStatus {
  NOT_STARTED
  IN_PROGRESS
  COMPLETED
}

enum Priority {
  LOW
  MEDIUM
  HIGH
}

enum GoalType {
  METRIC_AGGREGATE
  STANDALONE
}

enum GoalPeriod {
  WEEKLY
  MONTHLY
}

enum MilestoneStatus {
  LOCKED
  IN_PROGRESS
  MASTERED
}

model User {
  id            String         @id @default(cuid())
  email         String         @unique
  name          String?
  passwordHash  String?
  image         String?
  timezone      String         @default("UTC")
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt

  tasks         DailyTask[]
  goals         Goal[]
  skills        Skill[]
  courses       Course[]
  scratchNotes  ScratchNote[]

  @@index([email])
}

model DailyTask {
  id             String           @id @default(cuid())
  userId         String
  title          String
  description    String?
  status         TaskStatus       @default(NOT_STARTED)
  priority       Priority         @default(MEDIUM)
  scheduledDate  DateTime         @db.Date
  timeBlockStart String?          // "09:00"
  timeBlockEnd   String?          // "11:00"
  quantitativeHrs Float           @default(0.0)
  isOverdue      Boolean          @default(false)
  rolloverCount  Int              @default(0)
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt

  user           User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  linkedCourseId String?
  linkedCourse   Course?          @relation(fields: [linkedCourseId], references: [id], onDelete: SetNull)
  linkedMilestones SkillMilestone[]

  @@index([userId, scheduledDate])
  @@index([status])
}

model Goal {
  id             String       @id @default(cuid())
  userId         String
  title          String
  description    String?
  type           GoalType     @default(METRIC_AGGREGATE)
  period         GoalPeriod   @default(WEEKLY)
  targetMetric   Float?       // e.g., 20.0 (hours) or 8.0 (tasks)
  currentMetric  Float        @default(0.0)
  isCompleted    Boolean      @default(false)
  startDate      DateTime     @db.Date
  endDate        DateTime     @db.Date
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  user           User         @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, period, startDate, endDate])
}

model Skill {
  id          String           @id @default(cuid())
  userId      String
  title       String           // e.g., "Distributed Systems"
  description String?
  masteryPct  Float            @default(0.0)
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt

  user        User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  milestones  SkillMilestone[]

  @@index([userId])
}

model SkillMilestone {
  id          String          @id @default(cuid())
  skillId     String
  title       String          // e.g., "Consensus (Raft/Paxos)"
  description String?
  orderIndex  Int             // Serpentine tree visual position
  status      MilestoneStatus @default(LOCKED)
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  skill       Skill           @relation(fields: [skillId], references: [id], onDelete: Cascade)
  dailyTasks  DailyTask[]

  @@index([skillId, orderIndex])
}

model Course {
  id          String           @id @default(cuid())
  userId      String
  code        String           // e.g., "CS-301"
  title       String           // e.g., "Distributed Systems"
  targetGrade String?          // e.g., "95%" or "A"
  notes       String?          @db.Text // Markdown syllabus/notes
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt

  user        User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks       DailyTask[]
  resources   CourseResource[]
  objectives  CourseObjective[]

  @@index([userId])
}

model CourseObjective {
  id          String   @id @default(cuid())
  courseId    String
  title       String   // e.g., "Submit Lab 1"
  isCompleted Boolean  @default(false)
  dueDate     DateTime? @db.Date
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  course      Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@index([courseId])
}

model CourseResource {
  id          String   @id @default(cuid())
  courseId    String
  fileName    String
  fileSize    Int      // Strict <= 26214400 bytes (25MB)
  fileKey     String   // S3/R2 object key
  fileUrl     String
  mimeType    String
  createdAt   DateTime @default(now())

  course      Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@index([courseId])
}

model ScratchNote {
  id          String   @id @default(cuid())
  userId      String
  noteDate    DateTime @db.Date
  content     String   @db.Text
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, noteDate])
  @@index([userId, noteDate])
}
2. Core TypeScript Interfaces (src/types/index.ts)
TypeScript
export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
export type GoalType = 'METRIC_AGGREGATE' | 'STANDALONE';
export type GoalPeriod = 'WEEKLY' | 'MONTHLY';
export type MilestoneStatus = 'LOCKED' | 'IN_PROGRESS' | 'MASTERED';

export interface DailyTaskEntity {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  scheduledDate: string; // ISO YYYY-MM-DD
  timeBlockStart?: string | null;
  timeBlockEnd?: string | null;
  quantitativeHrs: number;
  isOverdue: boolean;
  rolloverCount: number;
  linkedCourseId?: string | null;
  linkedMilestoneIds: string[];
}

export interface DailyTelemetry {
  date: string;
  completionScore: number; // 0.0 to 100.0
  totalTasks: number;
  notStartedCount: number;
  inProgressCount: number;
  completedCount: number;
}

export interface SkillNode {
  id: string;
  skillId: string;
  title: string;
  description: string | null;
  orderIndex: number;
  status: MilestoneStatus;
}

export interface CourseVaultFile {
  id: string;
  courseId: string;
  fileName: string;
  fileSize: number;
  fileKey: string;
  fileUrl: string;
  mimeType: string;
  createdAt: string;
}

export interface ScratchNoteDTO {
  id: string;
  noteDate: string;
  content: string;
  updatedAt: string;
}
3. API Contract Specifications (Payload DTOs & Validation)
3.1 POST /api/academics/upload-url (Pre-signed S3 Upload)
Request Payload (Zod Validated):

TypeScript
import { z } from 'zod';

export const RequestUploadUrlSchema = z.object({
  courseId: z.string().cuid(),
  fileName: z.string().min(1).max(255),
  fileSize: z.number().int().positive().max(26214400, "File size exceeds strict 25MB threshold"),
  mimeType: z.enum([
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/zip',
    'text/plain',
    'text/markdown'
  ])
});
Success Response (200 OK):

JSON
{
  "uploadUrl": "[https://storage.planner-os.com/vault/cs301/uuid-syllabus.pdf?X-Amz-Signature=](https://storage.planner-os.com/vault/cs301/uuid-syllabus.pdf?X-Amz-Signature=)...",
  "fileKey": "vault/cs301/uuid-syllabus.pdf",
  "fileUrl": "[https://cdn.planner-os.com/vault/cs301/uuid-syllabus.pdf](https://cdn.planner-os.com/vault/cs301/uuid-syllabus.pdf)"
}
3.2 POST /api/scratchpad/promote (Convert Scratch Note to Task)
Request Payload:

TypeScript
export const PromoteScratchpadSchema = z.object({
  title: z.string().min(1).max(200),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  timeBlockStart: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  timeBlockEnd: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  quantitativeHrs: z.number().min(0).default(1.0),
  linkedCourseId: z.string().cuid().optional(),
  linkedMilestoneId: z.string().cuid().optional()
});
Success Response (201 Created):

JSON
{
  "success": true,
  "task": {
    "id": "clx...",
    "title": "Review Distributed Consensus",
    "status": "NOT_STARTED",
    "scheduledDate": "2026-08-15",
    "quantitativeHrs": 1.0,
    "isOverdue": false
  }
}
3.3 POST /api/tasks/rollover (Timezone Midnight Rollover Trigger)
Headers: Authorization: Bearer <CRON_SECRET>

Behavior: Scans all uncompleted tasks where scheduledDate < TODAY(user_timezone) and updates them in a single batch transaction.

Success Response (200 OK):

JSON
{
  "rolledOverCount": 3,
  "affectedUserIds": ["usr_1", "usr_2"]
}

***

### Verification Command for Step 2
To verify TypeScript compilation and Prisma validation without errors:
```bash
npx prisma validate && tsc --noEmit


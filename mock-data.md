***

```markdown
# mock-data.md — Production-Grade Seed Fixtures & Mock Datasets

## 1. Complete Prisma Database Seed (`prisma/seed.ts`)

```typescript
import { PrismaClient, TaskStatus, Priority, GoalType, GoalPeriod, MilestoneStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clean existing records
  await prisma.scratchNote.deleteMany();
  await prisma.courseResource.deleteMany();
  await prisma.courseObjective.deleteMany();
  await prisma.course.deleteMany();
  await prisma.skillMilestone.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.dailyTask.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Demo User
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const user = await prisma.user.create({
    data: {
      id: 'usr_master_builder_01',
      email: 'alex.builder@planner-os.io',
      name: 'Alex Chen',
      passwordHash,
      timezone: 'America/New_York',
    },
  });

  // 2. Create Academic Courses
  const courseCS301 = await prisma.course.create({
    data: {
      id: 'crs_cs301_dist_sys',
      userId: user.id,
      code: 'CS-301',
      title: 'Distributed Systems',
      targetGrade: '95%',
      notes: '# CS-301: Distributed Systems\n\n## Core Concepts\n- CAP Theorem & PACELC\n- Consensus: Paxos, Raft\n- Vector Clocks & Lamport Timestamps\n\n## Midterm Exam Date: Oct 24, 2026',
      objectives: {
        create: [
          { title: 'Submit Lab 1: RPC Sockets', isCompleted: true, dueDate: new Date('2026-08-20') },
          { title: 'Midterm Preparation (Modules 1-4)', isCompleted: false, dueDate: new Date('2026-10-24') },
          { title: 'Final Capstone: Fault-Tolerant KV Store', isCompleted: false, dueDate: new Date('2026-12-10') },
        ],
      },
      resources: {
        create: [
          {
            fileName: 'Syllabus_CS301_Fall2026.pdf',
            fileSize: 1245000,
            fileKey: 'vault/usr_master_builder_01/crs_cs301_dist_sys/syllabus.pdf',
            fileUrl: '[https://cdn.planner-os.com/vault/cs301/syllabus.pdf](https://cdn.planner-os.com/vault/cs301/syllabus.pdf)',
            mimeType: 'application/pdf',
          },
          {
            fileName: 'Raft_Consensus_Explained.pdf',
            fileSize: 4890000,
            fileKey: 'vault/usr_master_builder_01/crs_cs301_dist_sys/raft_paper.pdf',
            fileUrl: '[https://cdn.planner-os.com/vault/cs301/raft_paper.pdf](https://cdn.planner-os.com/vault/cs301/raft_paper.pdf)',
            mimeType: 'application/pdf',
          },
        ],
      },
    },
  });

  const courseCS402 = await prisma.course.create({
    data: {
      id: 'crs_cs402_adv_algo',
      userId: user.id,
      code: 'CS-402',
      title: 'Advanced Algorithms & Complexity',
      targetGrade: '92%',
      notes: '# CS-402: Advanced Algorithms\n\n- Dynamic Programming Optimizations\n- Network Flows (Ford-Fulkerson, Dinic)\n- NP-Completeness Reductions',
      objectives: {
        create: [
          { title: 'Problem Set 1: Max Flow', isCompleted: true, dueDate: new Date('2026-08-18') },
          { title: 'Problem Set 2: Linear Programming', isCompleted: false, dueDate: new Date('2026-09-05') },
        ],
      },
    },
  });

  // 3. Create Skills & Milestone Path Tree
  const skillDistSys = await prisma.skill.create({
    data: {
      id: 'skl_dist_sys_eng',
      userId: user.id,
      title: 'Distributed Systems Mastery',
      description: 'Foundational theory and hands-on implementation of fault-tolerant systems.',
      masteryPct: 60.0,
      milestones: {
        create: [
          {
            id: 'mls_node_1',
            title: 'Client-Server RPC Communication',
            description: 'Implement bi-directional gRPC protocol with protobuf.',
            orderIndex: 1,
            status: MilestoneStatus.MASTERED,
          },
          {
            id: 'mls_node_2',
            title: 'Consensus Protocols (Raft & Paxos)',
            description: 'Implement leader election, log replication, and heartbeat timers.',
            orderIndex: 2,
            status: MilestoneStatus.IN_PROGRESS,
          },
          {
            id: 'mls_node_3',
            title: 'Vector Clocks & CRDTs',
            description: 'Conflict-free replicated data types for state-based sync.',
            orderIndex: 3,
            status: MilestoneStatus.IN_PROGRESS,
          },
          {
            id: 'mls_node_4',
            title: 'Fault-Tolerant Distributed Key-Value Store',
            description: 'Final production-grade clustered key-value store with replication.',
            orderIndex: 4,
            status: MilestoneStatus.LOCKED,
          },
        ],
      },
    },
  });

  // 4. Create Macro Goals (Weekly & Monthly)
  await prisma.goal.createMany({
    data: [
      {
        userId: user.id,
        title: 'Grind 20 Hours of Technical Execution',
        description: 'Aggregate coding and systems implementation hours across the week.',
        type: GoalType.METRIC_AGGREGATE,
        period: GoalPeriod.WEEKLY,
        targetMetric: 20.0,
        currentMetric: 14.0,
        isCompleted: false,
        startDate: new Date('2026-08-10'),
        endDate: new Date('2026-08-16'),
      },
      {
        userId: user.id,
        title: 'Complete 8 Skill Milestones',
        description: 'Advance skill roadmaps across Distributed Systems and Algorithms.',
        type: GoalType.METRIC_AGGREGATE,
        period: GoalPeriod.WEEKLY,
        targetMetric: 8.0,
        currentMetric: 8.0,
        isCompleted: true,
        startDate: new Date('2026-08-10'),
        endDate: new Date('2026-08-16'),
      },
      {
        userId: user.id,
        title: 'Master Full-Stack & Systems Architecture',
        description: 'Complete all milestone targets for Distributed Systems path.',
        type: GoalType.STANDALONE,
        period: GoalPeriod.MONTHLY,
        targetMetric: 100.0,
        currentMetric: 60.0,
        isCompleted: false,
        startDate: new Date('2026-08-01'),
        endDate: new Date('2026-08-31'),
      },
    ],
  });

  // 5. Create Daily Tasks (Covering all states including Overdue Crimson)
  const today = new Date('2026-08-15');

  await prisma.dailyTask.create({
    data: {
      userId: user.id,
      title: 'CS-301 Problem Set 2: Vector Clocks',
      description: 'Implement causal ordering algorithm proofs.',
      status: TaskStatus.NOT_STARTED,
      priority: Priority.HIGH,
      scheduledDate: today,
      timeBlockStart: '09:00',
      timeBlockEnd: '11:00',
      quantitativeHrs: 2.0,
      isOverdue: true, // Overdue task rolling over from yesterday -> Crimson UI
      rolloverCount: 1,
      linkedCourseId: courseCS301.id,
    },
  });

  await prisma.dailyTask.create({
    data: {
      userId: user.id,
      title: 'Grind 2hr LeetCode Graph & Tree Algorithms',
      description: 'Solve 3 Hard problems on Topological Sort and Tarjan SCC.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.MEDIUM,
      scheduledDate: today,
      timeBlockStart: '13:00',
      timeBlockEnd: '15:00',
      quantitativeHrs: 2.0,
      isOverdue: false,
      rolloverCount: 0,
      linkedMilestones: {
        connect: [{ id: 'mls_node_2' }],
      },
    },
  });

  await prisma.dailyTask.create({
    data: {
      userId: user.id,
      title: 'Distributed Systems Paper Reading: Raft Consensus',
      description: 'Annotate sections 5.1 through 5.4 on leader election.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.MEDIUM,
      scheduledDate: today,
      timeBlockStart: '16:00',
      timeBlockEnd: '17:30',
      quantitativeHrs: 1.5,
      isOverdue: false,
      rolloverCount: 0,
      linkedCourseId: courseCS301.id,
    },
  });

  await prisma.dailyTask.create({
    data: {
      userId: user.id,
      title: 'Morning Architecture & Review Planning',
      description: 'Set daily priorities, verify calendar, and prepare scratchpad.',
      status: TaskStatus.COMPLETED,
      priority: Priority.LOW,
      scheduledDate: today,
      timeBlockStart: '08:00',
      timeBlockEnd: '08:30',
      quantitativeHrs: 0.5,
      isOverdue: false,
      rolloverCount: 0,
    },
  });

  // 6. Create Ambient Scratchpad Note for Today
  await prisma.scratchNote.create({
    data: {
      userId: user.id,
      noteDate: today,
      content: `- Remind professor about CS-301 lab 2 testing harness\n- Check DynamoDB paper section on vector clocks\n- Follow up on Raft state machine replication edge cases`,
    },
  });

  console.log('Deterministic seed data populated successfully for Planner OS.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
2. Mock API Response Fixtures
2.1 Daily Telemetry & Dashboard Response (GET /api/tasks?date=2026-08-15)
JSON
{
  "telemetry": {
    "date": "2026-08-15",
    "completionScore": 50.0,
    "totalTasks": 4,
    "notStartedCount": 1,
    "inProgressCount": 2,
    "completedCount": 1
  },
  "tasks": [
    {
      "id": "tsk_overdue_01",
      "title": "CS-301 Problem Set 2: Vector Clocks",
      "status": "NOT_STARTED",
      "priority": "HIGH",
      "scheduledDate": "2026-08-15",
      "timeBlockStart": "09:00",
      "timeBlockEnd": "11:00",
      "quantitativeHrs": 2.0,
      "isOverdue": true,
      "rolloverCount": 1,
      "linkedCourse": { "id": "crs_cs301_dist_sys", "code": "CS-301" }
    },
    {
      "id": "tsk_active_02",
      "title": "Grind 2hr LeetCode Graph & Tree Algorithms",
      "status": "IN_PROGRESS",
      "priority": "MEDIUM",
      "scheduledDate": "2026-08-15",
      "timeBlockStart": "13:00",
      "timeBlockEnd": "15:00",
      "quantitativeHrs": 2.0,
      "isOverdue": false,
      "rolloverCount": 0
    },
    {
      "id": "tsk_active_03",
      "title": "Distributed Systems Paper Reading: Raft Consensus",
      "status": "IN_PROGRESS",
      "priority": "MEDIUM",
      "scheduledDate": "2026-08-15",
      "timeBlockStart": "16:00",
      "timeBlockEnd": "17:30",
      "quantitativeHrs": 1.5,
      "isOverdue": false,
      "rolloverCount": 0
    },
    {
      "id": "tsk_done_04",
      "title": "Morning Architecture & Review Planning",
      "status": "COMPLETED",
      "priority": "LOW",
      "scheduledDate": "2026-08-15",
      "timeBlockStart": "08:00",
      "timeBlockEnd": "08:30",
      "quantitativeHrs": 0.5,
      "isOverdue": false,
      "rolloverCount": 0
    }
  ]
}
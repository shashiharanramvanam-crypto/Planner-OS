import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { CreateTaskSchema } from '@/types/api';
import { TaskStatus } from '@/types';

const DEFAULT_DEMO_USER_ID = 'usr_master_builder_01';

async function resolveUserId(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }
  return DEFAULT_DEMO_USER_ID;
}

export async function GET(request: NextRequest) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const dateParam =
    searchParams.get('date') || new Date().toISOString().split('T')[0];
  const targetDate = new Date(dateParam);

  try {
    const tasks = await db.dailyTask.findMany({
      where: {
        userId,
        scheduledDate: targetDate,
      },
      include: {
        linkedCourse: {
          select: { id: true, code: true, title: true },
        },
        linkedMilestones: {
          select: { id: true, title: true, skillId: true },
        },
      },
      orderBy: [
        { isOverdue: 'desc' },
        { priority: 'desc' },
        { timeBlockStart: 'asc' },
      ],
    });

    // Mathematical scoring: NOT_STARTED=0, IN_PROGRESS=0.5, COMPLETED=1.0
    const totalTasks = tasks.length;
    let scoreSum = 0;
    let notStartedCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;

    for (const t of tasks) {
      if (t.status === 'COMPLETED') {
        scoreSum += 1.0;
        completedCount++;
      } else if (t.status === 'IN_PROGRESS') {
        scoreSum += 0.5;
        inProgressCount++;
      } else {
        notStartedCount++;
      }
    }

    const completionScore =
      totalTasks > 0 ? Number(((scoreSum / totalTasks) * 100).toFixed(1)) : 0;

    return NextResponse.json(
      {
        telemetry: {
          date: dateParam,
          completionScore,
          totalTasks,
          notStartedCount,
          inProgressCount,
          completedCount,
        },
        tasks: tasks.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          status: t.status as TaskStatus,
          priority: t.priority,
          scheduledDate: dateParam,
          timeBlockStart: t.timeBlockStart,
          timeBlockEnd: t.timeBlockEnd,
          quantitativeHrs: t.quantitativeHrs,
          isOverdue: t.isOverdue,
          rolloverCount: t.rolloverCount,
          linkedCourse: t.linkedCourse,
          linkedMilestones: t.linkedMilestones,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to fetch tasks',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = CreateTaskSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      status,
      priority,
      scheduledDate,
      timeBlockStart,
      timeBlockEnd,
      quantitativeHrs,
      linkedCourseId,
      linkedMilestoneIds,
    } = parsed.data;

    const task = await db.dailyTask.create({
      data: {
        userId,
        title,
        description: description || null,
        status,
        priority,
        scheduledDate: new Date(scheduledDate),
        timeBlockStart: timeBlockStart || null,
        timeBlockEnd: timeBlockEnd || null,
        quantitativeHrs,
        isOverdue: false,
        rolloverCount: 0,
        linkedCourseId: linkedCourseId || null,
        ...(linkedMilestoneIds && linkedMilestoneIds.length > 0
          ? {
              linkedMilestones: {
                connect: linkedMilestoneIds.map((id) => ({ id })),
              },
            }
          : {}),
      },
      include: {
        linkedCourse: {
          select: { id: true, code: true, title: true },
        },
        linkedMilestones: {
          select: { id: true, title: true, skillId: true },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        task: {
          id: task.id,
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          scheduledDate,
          timeBlockStart: task.timeBlockStart,
          timeBlockEnd: task.timeBlockEnd,
          quantitativeHrs: task.quantitativeHrs,
          isOverdue: task.isOverdue,
          rolloverCount: task.rolloverCount,
          linkedCourse: task.linkedCourse,
          linkedMilestones: task.linkedMilestones,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to create task',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

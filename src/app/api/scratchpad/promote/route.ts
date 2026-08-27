import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { PromoteScratchpadSchema } from '@/types/api';

const DEFAULT_DEMO_USER_ID = 'usr_master_builder_01';

async function resolveUserId(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }
  return DEFAULT_DEMO_USER_ID;
}

export async function POST(request: NextRequest) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = PromoteScratchpadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const {
      title,
      scheduledDate,
      timeBlockStart,
      timeBlockEnd,
      priority,
      quantitativeHrs,
      linkedCourseId,
      linkedMilestoneId,
    } = parsed.data;

    const task = await db.dailyTask.create({
      data: {
        userId,
        title,
        status: 'NOT_STARTED',
        priority,
        scheduledDate: new Date(scheduledDate),
        timeBlockStart: timeBlockStart || null,
        timeBlockEnd: timeBlockEnd || null,
        quantitativeHrs,
        isOverdue: false,
        rolloverCount: 0,
        linkedCourseId: linkedCourseId || null,
        ...(linkedMilestoneId
          ? {
              linkedMilestones: {
                connect: [{ id: linkedMilestoneId }],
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
          status: task.status,
          priority: task.priority,
          scheduledDate: scheduledDate,
          timeBlockStart: task.timeBlockStart,
          timeBlockEnd: task.timeBlockEnd,
          quantitativeHrs: task.quantitativeHrs,
          isOverdue: task.isOverdue,
          linkedCourse: task.linkedCourse,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to promote scratchpad note to task',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

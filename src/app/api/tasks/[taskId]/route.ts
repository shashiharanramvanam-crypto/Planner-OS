import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { UpdateTaskSchema } from '@/types/api';

const DEFAULT_DEMO_USER_ID = 'usr_master_builder_01';

async function resolveUserId(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }
  return DEFAULT_DEMO_USER_ID;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { taskId } = params;

  try {
    const existing = await db.dailyTask.findUnique({
      where: { id: taskId },
    });

    if (!existing || existing.userId !== userId) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = UpdateTaskSchema.safeParse(body);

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

    const updated = await db.dailyTask.update({
      where: { id: taskId },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status }),
        ...(priority !== undefined && { priority }),
        ...(scheduledDate !== undefined && {
          scheduledDate: new Date(scheduledDate),
        }),
        ...(timeBlockStart !== undefined && { timeBlockStart }),
        ...(timeBlockEnd !== undefined && { timeBlockEnd }),
        ...(quantitativeHrs !== undefined && { quantitativeHrs }),
        ...(linkedCourseId !== undefined && { linkedCourseId }),
        ...(linkedMilestoneIds !== undefined && {
          linkedMilestones: {
            set: linkedMilestoneIds.map((id) => ({ id })),
          },
        }),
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
        task: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to update task',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { taskId } = params;

  try {
    const existing = await db.dailyTask.findUnique({
      where: { id: taskId },
    });

    if (!existing || existing.userId !== userId) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    await db.dailyTask.delete({
      where: { id: taskId },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to delete task',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

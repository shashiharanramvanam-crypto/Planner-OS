import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { z } from 'zod';

const DEFAULT_DEMO_USER_ID = 'usr_master_builder_01';

async function resolveUserId(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }
  return DEFAULT_DEMO_USER_ID;
}

const UpdateCourseSchema = z.object({
  code: z.string().min(1).max(50).optional(),
  title: z.string().min(1).max(200).optional(),
  targetGrade: z.string().max(20).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { courseId } = params;

  try {
    const course = await db.course.findUnique({
      where: { id: courseId },
      include: {
        objectives: {
          orderBy: [{ isCompleted: 'asc' }, { dueDate: 'asc' }],
        },
        resources: {
          orderBy: { createdAt: 'desc' },
        },
        tasks: {
          orderBy: [{ scheduledDate: 'desc' }, { priority: 'desc' }],
        },
      },
    });

    if (!course || course.userId !== userId) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json({ course }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to fetch course',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { courseId } = params;

  try {
    const existing = await db.course.findUnique({
      where: { id: courseId },
    });

    if (!existing || existing.userId !== userId) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = UpdateCourseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await db.course.update({
      where: { id: courseId },
      data: parsed.data,
    });

    return NextResponse.json({ success: true, course: updated }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to update course',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

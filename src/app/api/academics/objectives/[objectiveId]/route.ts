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

const UpdateObjectiveSchema = z.object({
  isCompleted: z.boolean().optional(),
  title: z.string().min(1).max(255).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { objectiveId: string } }
) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { objectiveId } = params;

  try {
    const objective = await db.courseObjective.findUnique({
      where: { id: objectiveId },
      include: { course: true },
    });

    if (!objective || objective.course.userId !== userId) {
      return NextResponse.json({ error: 'Objective not found' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = UpdateObjectiveSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await db.courseObjective.update({
      where: { id: objectiveId },
      data: parsed.data,
    });

    return NextResponse.json({ success: true, objective: updated }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to update objective',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

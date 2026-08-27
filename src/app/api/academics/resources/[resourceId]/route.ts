import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import db from '@/lib/db';

const DEFAULT_DEMO_USER_ID = 'usr_master_builder_01';

async function resolveUserId(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }
  return DEFAULT_DEMO_USER_ID;
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { resourceId: string } }
) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { resourceId } = params;

  try {
    const resource = await db.courseResource.findUnique({
      where: { id: resourceId },
      include: { course: true },
    });

    if (!resource || resource.course.userId !== userId) {
      return NextResponse.json({ error: 'Resource not found' }, { status: 404 });
    }

    await db.courseResource.delete({
      where: { id: resourceId },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to delete resource',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

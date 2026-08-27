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

const CreateResourceSchema = z.object({
  courseId: z.string().min(1),
  fileName: z.string().min(1).max(255),
  fileSize: z.number().int().positive().max(26214400),
  fileKey: z.string().min(1),
  fileUrl: z.string().min(1),
  mimeType: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = CreateResourceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { courseId, fileName, fileSize, fileKey, fileUrl, mimeType } =
      parsed.data;

    const course = await db.course.findUnique({
      where: { id: courseId },
    });

    if (!course || course.userId !== userId) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const resource = await db.courseResource.create({
      data: {
        courseId,
        fileName,
        fileSize,
        fileKey,
        fileUrl,
        mimeType,
      },
    });

    return NextResponse.json({ success: true, resource }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to record resource in database',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

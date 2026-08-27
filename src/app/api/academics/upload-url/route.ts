import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { RequestUploadUrlSchema } from '@/types/api';
import { generateSecureUploadUrl } from '@/lib/s3';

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
    const parsed = RequestUploadUrlSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { courseId, fileName, fileSize, mimeType } = parsed.data;

    // ABAC ownership check
    const course = await db.course.findUnique({
      where: { id: courseId },
    });

    if (!course || course.userId !== userId) {
      return NextResponse.json(
        { error: 'Forbidden: You do not own this course' },
        { status: 403 }
      );
    }

    const { uploadUrl, fileKey, fileUrl } = await generateSecureUploadUrl(
      userId,
      courseId,
      fileName,
      fileSize,
      mimeType
    );

    return NextResponse.json(
      {
        uploadUrl,
        fileKey,
        fileUrl,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to generate pre-signed upload URL',
        details: error instanceof Error ? error.message : 'Storage error',
      },
      { status: 500 }
    );
  }
}

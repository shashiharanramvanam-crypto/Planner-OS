import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { ScratchpadSaveSchema } from '@/types/api';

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

  try {
    const note = await db.scratchNote.findUnique({
      where: {
        userId_noteDate: {
          userId,
          noteDate: new Date(dateParam),
        },
      },
    });

    return NextResponse.json(
      {
        id: note?.id || null,
        noteDate: dateParam,
        content: note?.content || '',
        updatedAt: note?.updatedAt ? note.updatedAt.toISOString() : null,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to fetch scratchpad note',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = ScratchpadSaveSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { noteDate, content } = parsed.data;
    const noteDateObj = new Date(noteDate);

    const note = await db.scratchNote.upsert({
      where: {
        userId_noteDate: {
          userId,
          noteDate: noteDateObj,
        },
      },
      update: {
        content,
      },
      create: {
        userId,
        noteDate: noteDateObj,
        content,
      },
    });

    return NextResponse.json(
      {
        success: true,
        note: {
          id: note.id,
          noteDate,
          content: note.content,
          updatedAt: note.updatedAt.toISOString(),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to save scratchpad note',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

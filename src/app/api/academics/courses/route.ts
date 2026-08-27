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

const CreateCourseSchema = z.object({
  code: z.string().min(1).max(50),
  title: z.string().min(1).max(200),
  targetGrade: z.string().max(20).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET() {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const courses = await db.course.findMany({
      where: { userId },
      include: {
        objectives: {
          select: {
            id: true,
            title: true,
            isCompleted: true,
            dueDate: true,
          },
        },
        resources: {
          select: {
            id: true,
            fileName: true,
            fileSize: true,
            mimeType: true,
          },
        },
        _count: {
          select: {
            tasks: true,
            resources: true,
            objectives: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const enrichedCourses = courses.map((course) => {
      const totalObjectives = course.objectives.length;
      const completedObjectives = course.objectives.filter(
        (o) => o.isCompleted
      ).length;
      const progressPct =
        totalObjectives > 0
          ? Math.round((completedObjectives / totalObjectives) * 100)
          : 0;

      return {
        id: course.id,
        code: course.code,
        title: course.title,
        targetGrade: course.targetGrade,
        notes: course.notes,
        totalObjectives,
        completedObjectives,
        progressPct,
        resourceCount: course._count.resources,
        taskCount: course._count.tasks,
        objectives: course.objectives,
        resources: course.resources,
      };
    });

    return NextResponse.json({ courses: enrichedCourses }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to fetch courses',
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
    const parsed = CreateCourseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { code, title, targetGrade, notes } = parsed.data;

    const course = await db.course.create({
      data: {
        userId,
        code,
        title,
        targetGrade: targetGrade || null,
        notes: notes || null,
      },
    });

    return NextResponse.json({ success: true, course }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to create course',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

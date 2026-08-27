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

const CreateSkillSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional().nullable(),
  milestones: z
    .array(
      z.object({
        title: z.string().min(1).max(200),
        description: z.string().max(1000).optional().nullable(),
        orderIndex: z.number().int(),
      })
    )
    .optional(),
});

export async function GET() {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const skills = await db.skill.findMany({
      where: { userId },
      include: {
        milestones: {
          orderBy: { orderIndex: 'asc' },
          include: {
            dailyTasks: {
              select: {
                id: true,
                title: true,
                status: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const enrichedSkills = skills.map((skill) => {
      const total = skill.milestones.length;
      const mastered = skill.milestones.filter(
        (m) => m.status === 'MASTERED'
      ).length;
      const masteryPct =
        total > 0 ? Number(((mastered / total) * 100).toFixed(1)) : 0;

      return {
        id: skill.id,
        title: skill.title,
        description: skill.description,
        masteryPct,
        milestones: skill.milestones,
      };
    });

    return NextResponse.json({ skills: enrichedSkills }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to fetch skills roadmap',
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
    const parsed = CreateSkillSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { title, description, milestones } = parsed.data;

    const skill = await db.skill.create({
      data: {
        userId,
        title,
        description: description || null,
        masteryPct: 0.0,
        ...(milestones && milestones.length > 0
          ? {
              milestones: {
                create: milestones.map((m) => ({
                  title: m.title,
                  description: m.description || null,
                  orderIndex: m.orderIndex,
                  status: 'LOCKED',
                })),
              },
            }
          : {}),
      },
      include: {
        milestones: true,
      },
    });

    return NextResponse.json({ success: true, skill }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to create skill roadmap',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import db from '@/lib/db';
import { z } from 'zod';
import { MilestoneStatus } from '@/types';

const DEFAULT_DEMO_USER_ID = 'usr_master_builder_01';

async function resolveUserId(): Promise<string | null> {
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }
  return DEFAULT_DEMO_USER_ID;
}

const PatchMilestoneSchema = z.object({
  milestoneId: z.string().min(1),
  status: z.enum(['LOCKED', 'IN_PROGRESS', 'MASTERED']),
});

export async function PATCH(request: NextRequest) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = PatchMilestoneSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { milestoneId, status } = parsed.data;

    // Verify ABAC ownership
    const existing = await db.skillMilestone.findUnique({
      where: { id: milestoneId },
      include: {
        skill: true,
        dailyTasks: true,
      },
    });

    if (!existing || existing.skill.userId !== userId) {
      return NextResponse.json(
        { error: 'Forbidden: You do not own this milestone' },
        { status: 403 }
      );
    }

    // Execute atomic ACID transaction
    const result = await db.$transaction(async (tx) => {
      // 1. Update the Milestone status
      const updatedMilestone = await tx.skillMilestone.update({
        where: { id: milestoneId },
        data: { status: status as MilestoneStatus },
      });

      // 2. If status is MASTERED, complete all linked DailyTasks
      if (status === 'MASTERED') {
        const linkedTaskIds = existing.dailyTasks.map((t) => t.id);
        if (linkedTaskIds.length > 0) {
          await tx.dailyTask.updateMany({
            where: { id: { in: linkedTaskIds } },
            data: { status: 'COMPLETED' },
          });
        }
      }

      // 3. Recalculate parent Skill masteryPct
      const allMilestones = await tx.skillMilestone.findMany({
        where: { skillId: existing.skillId },
      });

      const total = allMilestones.length;
      const mastered = allMilestones.filter((m) =>
        m.id === milestoneId ? status === 'MASTERED' : m.status === 'MASTERED'
      ).length;

      const masteryPct =
        total > 0 ? Number(((mastered / total) * 100).toFixed(1)) : 0;

      const updatedSkill = await tx.skill.update({
        where: { id: existing.skillId },
        data: { masteryPct },
      });

      return {
        milestone: updatedMilestone,
        skill: updatedSkill,
      };
    });

    return NextResponse.json(
      {
        success: true,
        milestone: result.milestone,
        skill: result.skill,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to update milestone status',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

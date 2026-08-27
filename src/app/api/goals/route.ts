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

const CreateGoalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional().nullable(),
  type: z.enum(['METRIC_AGGREGATE', 'STANDALONE']).default('METRIC_AGGREGATE'),
  period: z.enum(['WEEKLY', 'MONTHLY']).default('WEEKLY'),
  targetMetric: z.number().positive(),
  currentMetric: z.number().min(0).default(0),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function GET(request: NextRequest) {
  const userId = await resolveUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period');

  try {
    const goals = await db.goal.findMany({
      where: {
        userId,
        ...(period ? { period: period as 'WEEKLY' | 'MONTHLY' } : {}),
      },
      orderBy: [{ isCompleted: 'asc' }, { createdAt: 'asc' }],
    });

    // Dynamically calculate aggregate roll-ups for METRIC_AGGREGATE goals
    const enrichedGoals = await Promise.all(
      goals.map(async (goal) => {
        if (goal.type === 'METRIC_AGGREGATE') {
          const completedTasksInWindow = await db.dailyTask.findMany({
            where: {
              userId,
              scheduledDate: {
                gte: goal.startDate,
                lte: goal.endDate,
              },
              status: 'COMPLETED',
            },
          });

          // Check if goal is quantitative hours or task count
          const isHoursGoal =
            goal.title.toLowerCase().includes('hour') ||
            goal.title.toLowerCase().includes('hr');

          const aggregatedValue = isHoursGoal
            ? completedTasksInWindow.reduce(
                (sum, t) => sum + (t.quantitativeHrs || 0),
                0
              )
            : completedTasksInWindow.length;

          // Merge with existing seeded currentMetric if higher
          const currentMetric = Math.max(goal.currentMetric, aggregatedValue);
          const isCompleted =
            goal.targetMetric !== null && currentMetric >= goal.targetMetric;

          return {
            ...goal,
            currentMetric,
            isCompleted: isCompleted || goal.isCompleted,
            startDate: goal.startDate.toISOString().split('T')[0],
            endDate: goal.endDate.toISOString().split('T')[0],
          };
        }

        return {
          ...goal,
          startDate: goal.startDate.toISOString().split('T')[0],
          endDate: goal.endDate.toISOString().split('T')[0],
        };
      })
    );

    return NextResponse.json({ goals: enrichedGoals }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to fetch macro goals',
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
    const parsed = CreateGoalSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation Error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const {
      title,
      description,
      type,
      period,
      targetMetric,
      currentMetric,
      startDate,
      endDate,
    } = parsed.data;

    const goal = await db.goal.create({
      data: {
        userId,
        title,
        description: description || null,
        type,
        period,
        targetMetric,
        currentMetric,
        isCompleted: currentMetric >= targetMetric,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    });

    return NextResponse.json({ success: true, goal }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to create goal',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

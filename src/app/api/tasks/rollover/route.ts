import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: NextRequest) {
  // Validate Cron Secret Authorization
  const authHeader = request.headers.get('authorization');
  const expectedSecret = process.env.CRON_SECRET || 'planner_os_cron_secret_high_entropy_token_987654321';
  
  if (
    !authHeader ||
    (!authHeader.includes(expectedSecret) &&
      authHeader !== `Bearer ${expectedSecret}`)
  ) {
    return NextResponse.json({ error: 'Unauthorized cron trigger' }, { status: 401 });
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find overdue uncompleted tasks before today
    const overdueTasks = await db.dailyTask.findMany({
      where: {
        status: {
          not: 'COMPLETED',
        },
        scheduledDate: {
          lt: today,
        },
      },
      select: {
        id: true,
        userId: true,
      },
    });

    if (overdueTasks.length === 0) {
      return NextResponse.json(
        { rolledOverCount: 0, affectedUserIds: [] },
        { status: 200 }
      );
    }

    const taskIds = overdueTasks.map((t) => t.id);
    const affectedUserIds = Array.from(new Set(overdueTasks.map((t) => t.userId)));

    // Perform atomic rollover update
    await db.dailyTask.updateMany({
      where: {
        id: { in: taskIds },
      },
      data: {
        scheduledDate: today,
        isOverdue: true,
        priority: 'HIGH',
        rolloverCount: {
          increment: 1,
        },
      },
    });

    return NextResponse.json(
      {
        rolledOverCount: taskIds.length,
        affectedUserIds,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to execute midnight task rollover',
        details: error instanceof Error ? error.message : 'Database error',
      },
      { status: 500 }
    );
  }
}

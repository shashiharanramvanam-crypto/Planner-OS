import { TaskStatus } from '@/types';

export interface DailyTelemetryBreakdown {
  totalTasks: number;
  completedCount: number;
  inProgressCount: number;
  notStartedCount: number;
  score: number; // 0.0 to 100.0
}

/**
 * Evaluates the weight W(T_i) for a single task status:
 * - NOT_STARTED = 0.0
 * - IN_PROGRESS = 0.5
 * - COMPLETED = 1.0
 */
export function calculateTaskWeight(status: TaskStatus): number {
  switch (status) {
    case 'COMPLETED':
      return 1.0;
    case 'IN_PROGRESS':
      return 0.5;
    case 'NOT_STARTED':
    default:
      return 0.0;
  }
}

/**
 * Computes the daily completion score:
 * P_d = ( \sum W(T_i) / N ) * 100
 */
export function calculateDailyScore(
  tasks: Array<{ status: TaskStatus }>
): number {
  if (!tasks || tasks.length === 0) {
    return 0.0;
  }

  const sum = tasks.reduce(
    (acc, task) => acc + calculateTaskWeight(task.status),
    0
  );
  return Number(((sum / tasks.length) * 100).toFixed(1));
}

/**
 * Computes full telemetry breakdown metrics for an array of tasks.
 */
export function calculateTelemetryBreakdown(
  tasks: Array<{ status: TaskStatus }>
): DailyTelemetryBreakdown {
  const totalTasks = tasks.length;
  let completedCount = 0;
  let inProgressCount = 0;
  let notStartedCount = 0;

  for (const task of tasks) {
    if (task.status === 'COMPLETED') {
      completedCount++;
    } else if (task.status === 'IN_PROGRESS') {
      inProgressCount++;
    } else {
      notStartedCount++;
    }
  }

  const score = calculateDailyScore(tasks);

  return {
    totalTasks,
    completedCount,
    inProgressCount,
    notStartedCount,
    score,
  };
}

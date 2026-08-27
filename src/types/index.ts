export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
export type GoalType = 'METRIC_AGGREGATE' | 'STANDALONE';
export type GoalPeriod = 'WEEKLY' | 'MONTHLY';
export type MilestoneStatus = 'LOCKED' | 'IN_PROGRESS' | 'MASTERED';

export interface DailyTaskEntity {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  scheduledDate: string; // ISO YYYY-MM-DD
  timeBlockStart?: string | null;
  timeBlockEnd?: string | null;
  quantitativeHrs: number;
  isOverdue: boolean;
  rolloverCount: number;
  linkedCourseId?: string | null;
  linkedCourse?: {
    id: string;
    code: string;
    title: string;
  } | null;
  linkedMilestones?: {
    id: string;
    title: string;
    skillId: string;
  }[];
}

export interface DailyTelemetry {
  date: string;
  completionScore: number; // 0.0 to 100.0
  totalTasks: number;
  notStartedCount: number;
  inProgressCount: number;
  completedCount: number;
}

export interface SkillNode {
  id: string;
  skillId: string;
  title: string;
  description: string | null;
  orderIndex: number;
  status: MilestoneStatus;
}

export interface CourseVaultFile {
  id: string;
  courseId: string;
  fileName: string;
  fileSize: number;
  fileKey: string;
  fileUrl: string;
  mimeType: string;
  createdAt: string;
}

export interface ScratchNoteDTO {
  id: string;
  noteDate: string;
  content: string;
  updatedAt: string;
}

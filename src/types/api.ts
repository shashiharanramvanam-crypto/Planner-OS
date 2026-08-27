import { z } from 'zod';

export const RequestUploadUrlSchema = z.object({
  courseId: z.string().min(1),
  fileName: z.string().min(1).max(255),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(26214400, 'File size exceeds strict 25MB threshold'),
  mimeType: z.enum([
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/zip',
    'text/plain',
    'text/markdown',
  ]),
});

export const PromoteScratchpadSchema = z.object({
  title: z.string().min(1).max(200),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  timeBlockStart: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  timeBlockEnd: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  quantitativeHrs: z.number().min(0).default(1.0),
  linkedCourseId: z.string().optional().nullable(),
  linkedMilestoneId: z.string().optional().nullable(),
});

export const ScratchpadSaveSchema = z.object({
  noteDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  content: z.string(),
});

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']).default('NOT_STARTED'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  timeBlockStart: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  timeBlockEnd: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  quantitativeHrs: z.number().min(0).default(0.0),
  linkedCourseId: z.string().optional().nullable(),
  linkedMilestoneIds: z.array(z.string()).optional(),
});

export const UpdateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  timeBlockStart: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  timeBlockEnd: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  quantitativeHrs: z.number().min(0).optional(),
  linkedCourseId: z.string().optional().nullable(),
  linkedMilestoneIds: z.array(z.string()).optional(),
});

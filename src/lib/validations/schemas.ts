import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().min(1, '제목은 필수입니다.').max(500, '제목은 500자 이내여야 합니다.'),
  estimated_minutes: z
    .number()
    .min(30, '최소 30분이어야 합니다.')
    .max(480, '최대 480분(8시간)이어야 합니다.')
    .refine((v) => v % 30 === 0, '30분 단위여야 합니다.'),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
  due_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식이어야 합니다.')
    .optional(),
  auto_schedule: z.boolean().default(true),
});

export const updateTaskSchema = z.object({
  status: z.enum(['completed', 'pending', 'archived'], {
    error: "'completed', 'pending', 'archived' 중 하나를 선택해야 합니다.",
  }),
});

export const getTasksQuerySchema = z.object({
  view: z.enum(['focus', 'all'], {
    error: "'focus' 또는 'all' 중 하나를 선택해야 합니다.",
  }),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식이어야 합니다.')
    .optional(),
});

const dayOfWeekSchema = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);

export const saveOnboardingSchema = z.object({
  work_type: z.enum(['freelancer', 'employee', 'student', 'other']),
  work_hours: z.object({
    start: z.string().regex(/^\d{2}:\d{2}$/, '시작 시간은 HH:mm 형식이어야 합니다.'),
    end: z.string().regex(/^\d{2}:\d{2}$/, '종료 시간은 HH:mm 형식이어야 합니다.'),
    days: z.array(dayOfWeekSchema).min(1, '최소 1개의 근무 요일을 선택해야 합니다.'),
  }),
  calendar_connected: z.boolean(),
  experience_level: z.enum(['beginner', 'intermediate', 'advanced']),
});

export const syncCalendarSchema = z.object({
  calendar_id: z.string().default('primary'),
  sync_token: z.string().optional(),
});

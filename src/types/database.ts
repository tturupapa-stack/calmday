export type Priority = 'high' | 'medium' | 'low';

export type TaskStatus = 'pending' | 'scheduled' | 'completed' | 'rescheduled' | 'archived';

export type FeatureMode = 'basic' | 'advanced';

export type CalendarSyncStatus = 'active' | 'disconnected' | 'error';

export type WorkType = 'freelancer' | 'employee' | 'student' | 'other';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type TaskView = 'focus' | 'all';

export interface User {
  id: string;
  email: string;
  name: string;
  google_calendar_token: string | null;
  work_hours_start: string | null;
  work_hours_end: string | null;
  work_days: string | null;
  feature_mode: FeatureMode;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  estimated_minutes: number;
  priority: Priority;
  status: TaskStatus;
  due_date: string | null;
  auto_schedule: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScheduleBlock {
  id: string;
  task_id: string;
  user_id: string;
  scheduled_start: string;
  scheduled_end: string;
  calendar_event_id: string | null;
  is_rescheduled: boolean;
  reschedule_count: number;
  created_at: string;
  updated_at: string;
}

export interface CalendarSync {
  id: string;
  user_id: string;
  calendar_id: string;
  sync_token: string | null;
  last_synced_at: string | null;
  status: CalendarSyncStatus;
  created_at: string;
  updated_at: string;
}

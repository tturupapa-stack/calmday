import type { DayOfWeek, ExperienceLevel, Priority, TaskStatus, WorkType } from './database';

// Common
export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

// API-001: Create Task
export interface CreateTaskRequest {
  title: string;
  estimated_minutes: number;
  priority?: Priority;
  due_date?: string;
  auto_schedule?: boolean;
}

export interface CreateTaskResponse {
  id: string;
  title: string;
  estimated_minutes: number;
  priority: Priority;
  due_date: string | null;
  status: 'scheduled' | 'pending';
  scheduled_start: string | null;
  scheduled_end: string | null;
  calendar_event_id: string | null;
  created_at: string;
}

// API-002: Get Tasks
export interface GetTasksQuery {
  view: 'focus' | 'all';
  date?: string;
}

export interface TaskSummary {
  id: string;
  title: string;
  estimated_minutes: number;
  priority: Priority;
  status: TaskStatus;
  scheduled_start: string | null;
  scheduled_end: string | null;
}

export interface GetTasksResponse {
  tasks: TaskSummary[];
  total_count: number;
  focus_count: number;
  completed_today: number;
  positive_message: string | null;
}

// API-003: Update Task
export interface UpdateTaskRequest {
  status: 'completed' | 'pending' | 'archived';
}

export interface RescheduledTask {
  task_id: string;
  old_start: string;
  new_start: string;
  reason: string;
}

export interface UpdateTaskResponse {
  id: string;
  status: 'completed' | 'pending' | 'archived';
  completed_at: string | null;
  archived_at: string | null;
  positive_message: string | null;
  rescheduled_tasks: RescheduledTask[];
}

// API-004: Calendar Sync
export interface SyncCalendarRequest {
  calendar_id: string;
  sync_token?: string;
}

export interface SyncCalendarResponse {
  synced_events: number;
  conflicts_resolved: number;
  rescheduled_tasks: RescheduledTask[];
  next_sync_token: string;
}

// API-005: Onboarding
export interface SaveOnboardingRequest {
  work_type: WorkType;
  work_hours: {
    start: string;
    end: string;
    days: DayOfWeek[];
  };
  calendar_connected: boolean;
  experience_level: ExperienceLevel;
}

export interface SaveOnboardingResponse {
  user_id: string;
  onboarding_completed: boolean;
  feature_mode: 'basic';
  work_hours: {
    start: string;
    end: string;
    days: DayOfWeek[];
  };
}

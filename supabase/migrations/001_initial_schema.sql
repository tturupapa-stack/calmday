-- Calmday Initial Schema
-- 4 entities: users, tasks, schedule_blocks, calendar_syncs

-- ============================================================
-- 1. Users table
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  google_calendar_token TEXT,
  work_hours_start VARCHAR(5) DEFAULT '09:00',
  work_hours_end VARCHAR(5) DEFAULT '18:00',
  work_days VARCHAR(50) DEFAULT 'mon,tue,wed,thu,fri',
  feature_mode VARCHAR(10) NOT NULL DEFAULT 'basic' CHECK (feature_mode IN ('basic', 'advanced')),
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. Tasks table
-- ============================================================
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  estimated_minutes INTEGER NOT NULL CHECK (estimated_minutes >= 30 AND estimated_minutes <= 480),
  priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  status VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'scheduled', 'completed', 'rescheduled', 'archived')),
  due_date DATE,
  auto_schedule BOOLEAN NOT NULL DEFAULT TRUE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(user_id, status);
CREATE INDEX idx_tasks_due_date ON tasks(user_id, due_date);

-- ============================================================
-- 3. Schedule Blocks table
-- ============================================================
CREATE TABLE IF NOT EXISTS schedule_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheduled_start TIMESTAMPTZ NOT NULL,
  scheduled_end TIMESTAMPTZ NOT NULL,
  calendar_event_id VARCHAR(255),
  is_rescheduled BOOLEAN NOT NULL DEFAULT FALSE,
  reschedule_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_schedule_blocks_user_time ON schedule_blocks(user_id, scheduled_start, scheduled_end);
CREATE INDEX idx_schedule_blocks_task ON schedule_blocks(task_id);

-- ============================================================
-- 4. Calendar Syncs table
-- ============================================================
CREATE TABLE IF NOT EXISTS calendar_syncs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  calendar_id VARCHAR(255) NOT NULL DEFAULT 'primary',
  sync_token TEXT,
  last_synced_at TIMESTAMPTZ,
  status VARCHAR(15) NOT NULL DEFAULT 'disconnected' CHECK (status IN ('active', 'disconnected', 'error')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, calendar_id)
);

-- ============================================================
-- 5. Updated_at trigger function
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_schedule_blocks_updated_at
  BEFORE UPDATE ON schedule_blocks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_calendar_syncs_updated_at
  BEFORE UPDATE ON calendar_syncs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 6. Row Level Security (RLS)
-- ============================================================

-- Users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Tasks
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tasks"
  ON tasks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own tasks"
  ON tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks"
  ON tasks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks"
  ON tasks FOR DELETE
  USING (auth.uid() = user_id);

-- Schedule Blocks
ALTER TABLE schedule_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own schedule blocks"
  ON schedule_blocks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own schedule blocks"
  ON schedule_blocks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own schedule blocks"
  ON schedule_blocks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own schedule blocks"
  ON schedule_blocks FOR DELETE
  USING (auth.uid() = user_id);

-- Calendar Syncs
ALTER TABLE calendar_syncs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own calendar syncs"
  ON calendar_syncs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own calendar syncs"
  ON calendar_syncs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own calendar syncs"
  ON calendar_syncs FOR UPDATE
  USING (auth.uid() = user_id);

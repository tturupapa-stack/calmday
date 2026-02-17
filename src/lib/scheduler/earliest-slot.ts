import { createClient } from '@/lib/supabase/server';

interface TimeSlot {
  start: string; // ISO 8601
  end: string; // ISO 8601
}

interface WorkHours {
  start: string; // HH:mm
  end: string; // HH:mm
  days: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
}

const DAY_MAP: Record<string, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

async function getUserWorkHours(userId: string): Promise<WorkHours> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('users')
    .select('work_hours_start, work_hours_end, work_days')
    .eq('id', userId)
    .single();

  const workDays = (data?.work_days ?? 'mon,tue,wed,thu,fri')
    .split(',')
    .map((d: string) => DAY_MAP[d.trim()] ?? 1);

  return {
    start: data?.work_hours_start ?? '09:00',
    end: data?.work_hours_end ?? '18:00',
    days: workDays,
  };
}

async function getExistingBlocks(
  userId: string,
  from: Date,
  to: Date,
): Promise<TimeSlot[]> {
  const supabase = await createClient();
  const { data: blocks } = await supabase
    .from('schedule_blocks')
    .select('scheduled_start, scheduled_end')
    .eq('user_id', userId)
    .gte('scheduled_start', from.toISOString())
    .lte('scheduled_end', to.toISOString())
    .order('scheduled_start');

  return (blocks ?? []).map((b) => ({
    start: b.scheduled_start,
    end: b.scheduled_end,
  }));
}

function parseTime(timeStr: string): { hours: number; minutes: number } {
  const [h, m] = timeStr.split(':').map(Number);
  return { hours: h!, minutes: m! };
}

function setTimeOnDate(date: Date, timeStr: string): Date {
  const { hours, minutes } = parseTime(timeStr);
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

function slotsOverlap(a: TimeSlot, b: TimeSlot): boolean {
  return new Date(a.start) < new Date(b.end) && new Date(a.end) > new Date(b.start);
}

/**
 * Find the earliest available time slot for a task.
 * Searches within work hours, avoiding existing schedule blocks.
 */
export async function findEarliestSlot(
  userId: string,
  durationMinutes: number,
  dueDate?: string,
): Promise<TimeSlot | null> {
  const workHours = await getUserWorkHours(userId);

  const now = new Date();
  const deadline = dueDate ? new Date(`${dueDate}T23:59:59`) : new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  // Get existing blocks for the search range
  const existingBlocks = await getExistingBlocks(userId, now, deadline);

  // Iterate day by day starting from today
  const currentDay = new Date(now);
  currentDay.setHours(0, 0, 0, 0);

  while (currentDay <= deadline) {
    // Check if this is a work day
    if (!workHours.days.includes(currentDay.getDay())) {
      currentDay.setDate(currentDay.getDate() + 1);
      continue;
    }

    const dayStart = setTimeOnDate(currentDay, workHours.start);
    const dayEnd = setTimeOnDate(currentDay, workHours.end);

    // If today and current time is past work start, start from next 30-min boundary
    let searchStart = dayStart;
    if (currentDay.toDateString() === now.toDateString() && now > dayStart) {
      searchStart = new Date(now);
      // Round up to next 30 minutes
      const minutes = searchStart.getMinutes();
      const roundedMinutes = Math.ceil(minutes / 30) * 30;
      searchStart.setMinutes(roundedMinutes, 0, 0);
    }

    // Try each 30-min slot in the work day
    let slotStart = new Date(searchStart);
    while (slotStart < dayEnd) {
      const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60 * 1000);

      // Slot must end within work hours
      if (slotEnd > dayEnd) break;

      // Slot must end before deadline
      if (slotEnd > deadline) return null;

      const candidate: TimeSlot = {
        start: slotStart.toISOString(),
        end: slotEnd.toISOString(),
      };

      // Check for conflicts
      const hasConflict = existingBlocks.some((block) => slotsOverlap(candidate, block));

      if (!hasConflict) {
        return candidate;
      }

      // Move to next 30-min boundary
      slotStart = new Date(slotStart.getTime() + 30 * 60 * 1000);
    }

    currentDay.setDate(currentDay.getDate() + 1);
  }

  return null;
}

/**
 * Reschedule overdue/conflicting tasks by finding new slots.
 */
export async function rescheduleTask(
  userId: string,
  taskId: string,
  durationMinutes: number,
  dueDate?: string,
): Promise<TimeSlot | null> {
  const supabase = await createClient();

  // Remove old schedule block
  await supabase.from('schedule_blocks').delete().eq('task_id', taskId);

  // Find new slot
  const newSlot = await findEarliestSlot(userId, durationMinutes, dueDate);

  if (newSlot) {
    await supabase.from('schedule_blocks').insert({
      task_id: taskId,
      user_id: userId,
      scheduled_start: newSlot.start,
      scheduled_end: newSlot.end,
      is_rescheduled: true,
    });

    await supabase
      .from('tasks')
      .update({ status: 'scheduled' })
      .eq('id', taskId);
  }

  return newSlot;
}

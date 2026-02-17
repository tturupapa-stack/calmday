import { createClient } from '@/lib/supabase/server';
import { listEvents } from './client';
import type { RescheduledTask } from '@/types';

interface SyncResult {
  syncedEvents: number;
  conflictsResolved: number;
  rescheduledTasks: RescheduledTask[];
  nextSyncToken: string;
}

export async function syncCalendar(
  userId: string,
  calendarId: string,
  syncToken?: string,
): Promise<SyncResult> {
  const supabase = await createClient();

  // Determine time range for full sync
  const now = new Date();
  const twoWeeksLater = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const events = await listEvents(
    userId,
    calendarId,
    now.toISOString(),
    twoWeeksLater.toISOString(),
    syncToken,
  );

  let conflictsResolved = 0;
  const rescheduledTasks: RescheduledTask[] = [];

  // Check for conflicts with existing schedule blocks
  for (const event of events.items ?? []) {
    if (event.status === 'cancelled' || !event.start?.dateTime || !event.end?.dateTime) continue;

    const eventStart = new Date(event.start.dateTime);
    const eventEnd = new Date(event.end.dateTime);

    // Find schedule blocks that overlap with this calendar event
    const { data: conflictingBlocks } = await supabase
      .from('schedule_blocks')
      .select('id, task_id, scheduled_start, scheduled_end')
      .eq('user_id', userId)
      .lt('scheduled_start', eventEnd.toISOString())
      .gt('scheduled_end', eventStart.toISOString())
      .is('calendar_event_id', null);

    if (conflictingBlocks && conflictingBlocks.length > 0) {
      for (const block of conflictingBlocks) {
        // Mark task for rescheduling
        await supabase
          .from('tasks')
          .update({ status: 'rescheduled' })
          .eq('id', block.task_id);

        await supabase.from('schedule_blocks').delete().eq('id', block.id);

        rescheduledTasks.push({
          task_id: block.task_id,
          old_start: block.scheduled_start,
          new_start: '', // Will be filled by scheduler
          reason: '외부 캘린더 이벤트와 충돌',
        });

        conflictsResolved++;
      }
    }
  }

  // Update sync record
  await supabase
    .from('calendar_syncs')
    .upsert(
      {
        user_id: userId,
        calendar_id: calendarId,
        sync_token: events.nextSyncToken ?? null,
        last_synced_at: new Date().toISOString(),
        status: 'active' as const,
      },
      { onConflict: 'user_id,calendar_id' },
    );

  return {
    syncedEvents: events.items?.length ?? 0,
    conflictsResolved,
    rescheduledTasks,
    nextSyncToken: events.nextSyncToken ?? '',
  };
}

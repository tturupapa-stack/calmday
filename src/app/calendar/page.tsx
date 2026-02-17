'use client';

import { Header } from '@/components/layout/header';
import { WeeklyView } from '@/components/calendar/weekly-view';
import { SyncButton } from '@/components/calendar/sync-button';
import { useTasks } from '@/hooks/use-tasks';
import { useCalendar } from '@/hooks/use-calendar';

export default function CalendarPage() {
  const { tasks, loading, refetch } = useTasks('all');
  const { syncing, syncCalendar } = useCalendar();

  const handleSync = async () => {
    await syncCalendar();
    await refetch();
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-stone-900">주간 캘린더</h2>
          <SyncButton syncing={syncing} onSync={handleSync} />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-stone-300 border-t-stone-900" />
          </div>
        ) : (
          <WeeklyView tasks={tasks} />
        )}
      </main>
    </div>
  );
}

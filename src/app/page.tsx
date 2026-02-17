'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/header';
import { TaskList } from '@/components/task/task-list';
import { TaskForm } from '@/components/task/task-form';
import { SyncButton } from '@/components/calendar/sync-button';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useTasks } from '@/hooks/use-tasks';
import { useCalendar } from '@/hooks/use-calendar';

export default function FocusPage() {
  const { tasks, completedToday, focusCount, loading, createTask, updateTaskStatus, refetch } =
    useTasks('focus');
  const { syncing, syncCalendar } = useCalendar();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);

  // Auto-sync on page load
  useEffect(() => {
    syncCalendar().then(() => refetch());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleComplete = async (taskId: string) => {
    await updateTaskStatus(taskId, 'completed');
  };

  const handleSync = async () => {
    await syncCalendar();
    await refetch();
  };

  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-sm text-stone-500">{today}</p>
            <h2 className="mt-1 text-xl font-semibold text-stone-900">오늘의 포커스</h2>
            <p className="mt-0.5 text-sm text-stone-400">
              {completedToday > 0
                ? `${completedToday}개 완료 / ${focusCount}개 예정`
                : `${focusCount}개의 중요한 일에 집중하세요`}
            </p>
          </div>
          <div className="flex gap-2">
            <SyncButton syncing={syncing} onSync={handleSync} />
            <Button size="sm" onClick={() => setShowCreateModal(true)}>
              + 태스크
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-stone-300 border-t-stone-900" />
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            onComplete={handleComplete}
            emptyMessage="아직 태스크가 없어요. 새 태스크를 추가해보세요!"
          />
        )}

        <Dialog
          open={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="새 태스크"
        >
          <TaskForm
            loading={creating}
            onSubmit={async (task) => {
              setCreating(true);
              await createTask(task);
              setCreating(false);
              setShowCreateModal(false);
            }}
            onCancel={() => setShowCreateModal(false)}
          />
        </Dialog>
      </main>
    </div>
  );
}

'use client';

import { TaskCard } from './task-card';
import type { TaskSummary } from '@/types';

interface TaskListProps {
  tasks: TaskSummary[];
  onComplete: (taskId: string) => void;
  emptyMessage?: string;
}

export function TaskList({
  tasks,
  onComplete,
  emptyMessage = '표시할 태스크가 없습니다.',
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm text-stone-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onComplete={onComplete} />
      ))}
    </div>
  );
}

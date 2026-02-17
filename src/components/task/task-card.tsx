'use client';

import { Card } from '@/components/ui/card';
import type { TaskSummary } from '@/types';

interface TaskCardProps {
  task: TaskSummary;
  onComplete: (taskId: string) => void;
}

const priorityStyles = {
  high: 'border-l-red-400',
  medium: 'border-l-amber-400',
  low: 'border-l-stone-300',
};

const priorityLabels = {
  high: '높음',
  medium: '보통',
  low: '낮음',
};

const statusLabels: Record<string, string> = {
  scheduled: '예정',
  pending: '대기',
  completed: '완료',
  rescheduled: '재조정',
};

function formatTime(isoString: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function TaskCard({ task, onComplete }: TaskCardProps) {
  const isCompleted = task.status === 'completed';

  return (
    <Card
      className={`border-l-4 ${priorityStyles[task.priority]} ${isCompleted ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h3
              className={`text-sm font-medium ${isCompleted ? 'text-stone-400 line-through' : 'text-stone-900'}`}
            >
              {task.title}
            </h3>
          </div>

          <div className="flex items-center gap-3 text-xs text-stone-500">
            <span>{task.estimated_minutes}분</span>
            <span>{priorityLabels[task.priority]}</span>
            {task.scheduled_start && (
              <span>
                {formatTime(task.scheduled_start)} - {formatTime(task.scheduled_end)}
              </span>
            )}
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                task.status === 'scheduled'
                  ? 'bg-blue-50 text-blue-600'
                  : task.status === 'rescheduled'
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-stone-50 text-stone-500'
              }`}
            >
              {statusLabels[task.status] ?? task.status}
            </span>
          </div>
        </div>

        {!isCompleted && (
          <button
            onClick={() => onComplete(task.id)}
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-stone-300 text-stone-400 transition-colors hover:border-stone-500 hover:text-stone-600"
            aria-label="완료"
          >
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </button>
        )}
      </div>
    </Card>
  );
}

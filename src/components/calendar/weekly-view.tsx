'use client';

import { useMemo } from 'react';
import { TimeBlock } from './time-block';
import type { TaskSummary } from '@/types';

interface WeeklyViewProps {
  tasks: TaskSummary[];
  workStart?: string;
  workEnd?: string;
}

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];

function getWeekDates(): Date[] {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  monday.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function parseTime(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return h! * 60 + m!;
}

function formatHour(hour: number): string {
  return `${hour.toString().padStart(2, '0')}:00`;
}

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

export function WeeklyView({ tasks, workStart = '09:00', workEnd = '18:00' }: WeeklyViewProps) {
  const weekDates = useMemo(() => getWeekDates(), []);
  const startMinutes = parseTime(workStart);
  const endMinutes = parseTime(workEnd);
  const totalMinutes = endMinutes - startMinutes;
  const startHour = Math.floor(startMinutes / 60);
  const endHour = Math.ceil(endMinutes / 60);
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);

  const isToday = (date: Date) => {
    const now = new Date();
    return date.toDateString() === now.toDateString();
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
      {/* Header */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-stone-100">
        <div className="p-2" />
        {weekDates.map((date, i) => (
          <div
            key={i}
            className={`border-l border-stone-100 p-2 text-center ${isToday(date) ? 'bg-stone-50' : ''}`}
          >
            <p className="text-xs text-stone-400">{DAYS[i]}</p>
            <p
              className={`text-sm font-medium ${isToday(date) ? 'text-stone-900' : 'text-stone-600'}`}
            >
              {date.getDate()}
            </p>
          </div>
        ))}
      </div>

      {/* Time Grid */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)]">
        {/* Hour labels */}
        <div>
          {hours.map((hour) => (
            <div
              key={hour}
              className="flex h-16 items-start justify-end border-b border-stone-50 pr-2 pt-0.5 text-xs text-stone-400"
            >
              {formatHour(hour)}
            </div>
          ))}
        </div>

        {/* Day columns */}
        {weekDates.map((date, dayIndex) => {
          const dayStr = date.toISOString().split('T')[0];
          const dayTasks = tasks.filter((t) => {
            if (!t.scheduled_start) return false;
            return t.scheduled_start.startsWith(dayStr!);
          });

          return (
            <div
              key={dayIndex}
              className={`relative border-l border-stone-100 ${isToday(date) ? 'bg-stone-50/50' : ''}`}
            >
              {hours.map((hour) => (
                <div key={hour} className="h-16 border-b border-stone-50" />
              ))}

              {/* Task blocks */}
              {dayTasks.map((task) => {
                if (!task.scheduled_start || !task.scheduled_end) return null;
                const taskStart = new Date(task.scheduled_start);
                const taskEnd = new Date(task.scheduled_end);
                const taskStartMin = taskStart.getHours() * 60 + taskStart.getMinutes();
                const taskEndMin = taskEnd.getHours() * 60 + taskEnd.getMinutes();

                const topPercent = ((taskStartMin - startMinutes) / totalMinutes) * 100;
                const heightPercent = ((taskEndMin - taskStartMin) / totalMinutes) * 100;

                return (
                  <TimeBlock
                    key={task.id}
                    title={task.title}
                    startTime={formatShortTime(task.scheduled_start)}
                    endTime={formatShortTime(task.scheduled_end)}
                    priority={task.priority}
                    topPercent={topPercent}
                    heightPercent={heightPercent}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

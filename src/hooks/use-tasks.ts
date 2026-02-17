'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CreateTaskRequest, GetTasksResponse, TaskSummary } from '@/types';

export function useTasks(view: 'focus' | 'all' = 'focus') {
  const [data, setData] = useState<GetTasksResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/tasks?view=${view}`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const json = await res.json();
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [view]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (task: CreateTaskRequest): Promise<TaskSummary | null> => {
    try {
      const res = await fetch('/api/v1/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message ?? 'Failed to create task');
      }
      const created = await res.json();
      await fetchTasks();
      return created;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
      return null;
    }
  };

  const updateTaskStatus = async (
    taskId: string,
    status: 'completed' | 'pending' | 'archived',
  ) => {
    try {
      const res = await fetch(`/api/v1/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update task');
      await fetchTasks();
      return await res.json();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
      return null;
    }
  };

  return {
    tasks: data?.tasks ?? [],
    totalCount: data?.total_count ?? 0,
    focusCount: data?.focus_count ?? 0,
    completedToday: data?.completed_today ?? 0,
    positiveMessage: data?.positive_message ?? null,
    loading,
    error,
    refetch: fetchTasks,
    createTask,
    updateTaskStatus,
  };
}

'use client';

import { useState } from 'react';
import type { SyncCalendarResponse } from '@/types';

export function useCalendar() {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<SyncCalendarResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const syncCalendar = async (syncToken?: string) => {
    setSyncing(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/calendar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ calendar_id: 'primary', sync_token: syncToken }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message ?? 'Sync failed');
      }
      const data: SyncCalendarResponse = await res.json();
      setLastSync(data);
      return data;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
      return null;
    } finally {
      setSyncing(false);
    }
  };

  return { syncing, lastSync, error, syncCalendar };
}

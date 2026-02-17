'use client';

import { Button } from '@/components/ui/button';

interface SyncButtonProps {
  syncing: boolean;
  onSync: () => void;
}

export function SyncButton({ syncing, onSync }: SyncButtonProps) {
  return (
    <Button variant="secondary" size="sm" onClick={onSync} disabled={syncing}>
      <svg
        className={`mr-1.5 h-4 w-4 ${syncing ? 'animate-spin' : ''}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
        />
      </svg>
      {syncing ? '동기화 중...' : '캘린더 동기화'}
    </Button>
  );
}

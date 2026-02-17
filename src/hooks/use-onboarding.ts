'use client';

import { useState } from 'react';
import type { SaveOnboardingRequest, SaveOnboardingResponse } from '@/types';

export function useOnboarding() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveOnboarding = async (
    data: SaveOnboardingRequest,
  ): Promise<SaveOnboardingResponse | null> => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/users/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message ?? 'Failed to save onboarding');
      }
      return await res.json();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
      return null;
    } finally {
      setSaving(false);
    }
  };

  return { saving, error, saveOnboarding };
}

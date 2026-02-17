import type { ApiError } from '@/types';

export function createApiError(
  code: string,
  message: string,
  details?: Record<string, string[]>,
): ApiError {
  return {
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };
}

export function formatZodErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const details: Record<string, string[]> = {};
  for (const issue of issues) {
    const field = issue.path.join('.');
    if (!details[field]) {
      details[field] = [];
    }
    details[field].push(issue.message);
  }
  return details;
}

export function todayDateString(): string {
  return new Date().toISOString().split('T')[0]!;
}

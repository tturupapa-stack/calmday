import { createClient } from '@/lib/supabase/server';

interface CalendarEvent {
  id: string;
  summary: string;
  start: { dateTime: string; timeZone?: string };
  end: { dateTime: string; timeZone?: string };
  status: string;
}

interface CalendarListResponse {
  items: CalendarEvent[];
  nextSyncToken?: string;
  nextPageToken?: string;
}

interface CreateEventParams {
  calendarId: string;
  summary: string;
  startDateTime: string;
  endDateTime: string;
  description?: string;
}

async function getGoogleToken(userId: string): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('users')
    .select('google_calendar_token')
    .eq('id', userId)
    .single();

  if (error || !data?.google_calendar_token) {
    throw new Error('GOOGLE_TOKEN_EXPIRED');
  }

  return data.google_calendar_token;
}

async function googleFetch(url: string, token: string, options?: RequestInit) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (response.status === 401) {
    throw new Error('GOOGLE_TOKEN_EXPIRED');
  }

  if (!response.ok) {
    throw new Error('EXTERNAL_API_ERROR');
  }

  return response.json();
}

export async function listEvents(
  userId: string,
  calendarId: string,
  timeMin: string,
  timeMax: string,
  syncToken?: string,
): Promise<CalendarListResponse> {
  const token = await getGoogleToken(userId);
  const baseUrl = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;

  const params = new URLSearchParams({
    singleEvents: 'true',
    orderBy: 'startTime',
  });

  if (syncToken) {
    params.set('syncToken', syncToken);
  } else {
    params.set('timeMin', timeMin);
    params.set('timeMax', timeMax);
  }

  return googleFetch(`${baseUrl}?${params.toString()}`, token);
}

export async function createEvent(
  userId: string,
  params: CreateEventParams,
): Promise<CalendarEvent> {
  const token = await getGoogleToken(userId);
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(params.calendarId)}/events`;

  return googleFetch(url, token, {
    method: 'POST',
    body: JSON.stringify({
      summary: params.summary,
      description: params.description ?? 'Calmday Task',
      start: { dateTime: params.startDateTime },
      end: { dateTime: params.endDateTime },
    }),
  });
}

export async function deleteEvent(
  userId: string,
  calendarId: string,
  eventId: string,
): Promise<void> {
  const token = await getGoogleToken(userId);
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`;

  const response = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 401) {
    throw new Error('GOOGLE_TOKEN_EXPIRED');
  }

  if (!response.ok && response.status !== 404) {
    throw new Error('EXTERNAL_API_ERROR');
  }
}

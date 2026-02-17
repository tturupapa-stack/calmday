import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { syncCalendarSchema } from '@/lib/validations/schemas';
import { createApiError, formatZodErrors } from '@/lib/utils';
import { syncCalendar } from '@/lib/google-calendar/sync';

// POST /api/v1/calendar/sync
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        createApiError('UNAUTHORIZED', '유효하지 않은 인증 토큰입니다.'),
        { status: 401 },
      );
    }

    const body = await request.json();
    const result = syncCalendarSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        createApiError('VALIDATION_ERROR', '입력값이 올바르지 않습니다.', formatZodErrors(result.error.issues)),
        { status: 400 },
      );
    }

    const { calendar_id, sync_token } = result.data;

    const syncResult = await syncCalendar(user.id, calendar_id, sync_token);

    return NextResponse.json({
      synced_events: syncResult.syncedEvents,
      conflicts_resolved: syncResult.conflictsResolved,
      rescheduled_tasks: syncResult.rescheduledTasks,
      next_sync_token: syncResult.nextSyncToken,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'GOOGLE_TOKEN_EXPIRED') {
        return NextResponse.json(
          createApiError('GOOGLE_TOKEN_EXPIRED', 'Google Calendar 인증이 만료되었습니다. 다시 연결해주세요.'),
          { status: 401 },
        );
      }
      if (error.message === 'EXTERNAL_API_ERROR') {
        return NextResponse.json(
          createApiError('EXTERNAL_API_ERROR', 'Google Calendar API 응답 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'),
          { status: 502 },
        );
      }
    }

    return NextResponse.json(
      createApiError('INTERNAL_ERROR', '서버 내부 오류가 발생했습니다.'),
      { status: 500 },
    );
  }
}

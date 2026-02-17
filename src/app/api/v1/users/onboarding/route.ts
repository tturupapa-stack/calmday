import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { saveOnboardingSchema } from '@/lib/validations/schemas';
import { createApiError, formatZodErrors } from '@/lib/utils';

// POST /api/v1/users/onboarding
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
    const result = saveOnboardingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        createApiError(
          'VALIDATION_ERROR',
          '필수 필드가 누락되었거나 형식이 잘못되었습니다.',
          formatZodErrors(result.error.issues),
        ),
        { status: 400 },
      );
    }

    const { work_hours, calendar_connected } = result.data;

    const { error: updateError } = await supabase
      .from('users')
      .update({
        work_hours_start: work_hours.start,
        work_hours_end: work_hours.end,
        work_days: work_hours.days.join(','),
        onboarding_completed: true,
        feature_mode: 'basic',
      })
      .eq('id', user.id);

    if (updateError) {
      return NextResponse.json(
        createApiError('INTERNAL_ERROR', '온보딩 설정 저장 중 오류가 발생했습니다.'),
        { status: 500 },
      );
    }

    // If calendar connected, initialize calendar sync record
    if (calendar_connected) {
      await supabase.from('calendar_syncs').upsert(
        {
          user_id: user.id,
          calendar_id: 'primary',
          status: 'active',
        },
        { onConflict: 'user_id,calendar_id' },
      );
    }

    return NextResponse.json({
      user_id: user.id,
      onboarding_completed: true,
      feature_mode: 'basic' as const,
      work_hours: {
        start: work_hours.start,
        end: work_hours.end,
        days: work_hours.days,
      },
    });
  } catch {
    return NextResponse.json(
      createApiError('INTERNAL_ERROR', '서버 내부 오류가 발생했습니다.'),
      { status: 500 },
    );
  }
}

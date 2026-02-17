import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createTaskSchema, getTasksQuerySchema } from '@/lib/validations/schemas';
import { createApiError, formatZodErrors, todayDateString } from '@/lib/utils';
import { findEarliestSlot } from '@/lib/scheduler/earliest-slot';
import { createEvent } from '@/lib/google-calendar/client';
import { getRandomPositiveMessage } from '@/lib/messages/positive';

// POST /api/v1/tasks - Create Task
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
    const result = createTaskSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        createApiError('VALIDATION_ERROR', '필수 필드가 누락되었습니다.', formatZodErrors(result.error.issues)),
        { status: 400 },
      );
    }

    const { title, estimated_minutes, priority, due_date, auto_schedule } = result.data;

    // Create the task
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        title,
        estimated_minutes,
        priority,
        due_date: due_date ?? null,
        auto_schedule,
        status: auto_schedule ? 'scheduled' : 'pending',
      })
      .select()
      .single();

    if (taskError || !task) {
      return NextResponse.json(
        createApiError('INTERNAL_ERROR', '태스크 생성 중 오류가 발생했습니다.'),
        { status: 500 },
      );
    }

    let scheduledStart: string | null = null;
    let scheduledEnd: string | null = null;
    let calendarEventId: string | null = null;

    // Auto-schedule if enabled
    if (auto_schedule) {
      const slot = await findEarliestSlot(user.id, estimated_minutes, due_date ?? undefined);

      if (!slot) {
        // Rollback: mark as pending since no slot available
        await supabase.from('tasks').update({ status: 'pending' }).eq('id', task.id);

        return NextResponse.json(
          createApiError(
            'NO_AVAILABLE_SLOT',
            '마감일 내에 배치 가능한 빈 시간이 없습니다.',
            due_date
              ? { due_date: [`${due_date}까지 ${estimated_minutes}분 블록을 배치할 수 있는 시간이 없습니다.`] }
              : undefined,
          ),
          { status: 422 },
        );
      }

      scheduledStart = slot.start;
      scheduledEnd = slot.end;

      // Create schedule block
      const { error: blockError } = await supabase.from('schedule_blocks').insert({
        task_id: task.id,
        user_id: user.id,
        scheduled_start: scheduledStart,
        scheduled_end: scheduledEnd,
      });

      if (blockError) {
        await supabase.from('tasks').update({ status: 'pending' }).eq('id', task.id);
      }

      // Try to create Google Calendar event
      try {
        const { data: profile } = await supabase
          .from('users')
          .select('google_calendar_token')
          .eq('id', user.id)
          .single();

        if (profile?.google_calendar_token) {
          const calendarEvent = await createEvent(user.id, {
            calendarId: 'primary',
            summary: title,
            startDateTime: scheduledStart,
            endDateTime: scheduledEnd,
          });

          calendarEventId = calendarEvent.id;

          await supabase
            .from('schedule_blocks')
            .update({ calendar_event_id: calendarEventId })
            .eq('task_id', task.id);
        }
      } catch {
        // Calendar event creation is best-effort
      }
    }

    return NextResponse.json(
      {
        id: task.id,
        title: task.title,
        estimated_minutes: task.estimated_minutes,
        priority: task.priority,
        due_date: task.due_date,
        status: auto_schedule && scheduledStart ? 'scheduled' : 'pending',
        scheduled_start: scheduledStart,
        scheduled_end: scheduledEnd,
        calendar_event_id: calendarEventId,
        created_at: task.created_at,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      createApiError('INTERNAL_ERROR', '서버 내부 오류가 발생했습니다.'),
      { status: 500 },
    );
  }
}

// GET /api/v1/tasks - Get Tasks
export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams;
    const queryResult = getTasksQuerySchema.safeParse({
      view: searchParams.get('view'),
      date: searchParams.get('date') ?? undefined,
    });

    if (!queryResult.success) {
      return NextResponse.json(
        createApiError('VALIDATION_ERROR', '잘못된 쿼리 파라미터입니다.', formatZodErrors(queryResult.error.issues)),
        { status: 400 },
      );
    }

    const { view, date } = queryResult.data;
    const targetDate = date ?? todayDateString();

    // Build query for tasks
    let query = supabase
      .from('tasks')
      .select('id, title, estimated_minutes, priority, status')
      .eq('user_id', user.id)
      .not('status', 'eq', 'archived');

    if (view === 'focus') {
      // Focus view: top 3 tasks for today, ordered by priority
      query = query
        .in('status', ['scheduled', 'pending', 'rescheduled'])
        .order('priority', { ascending: true }) // high first
        .limit(3);
    }

    const { data: tasks, error } = await query;

    if (error) {
      return NextResponse.json(
        createApiError('INTERNAL_ERROR', '태스크 조회 중 오류가 발생했습니다.'),
        { status: 500 },
      );
    }

    // Get schedule blocks for these tasks
    const taskIds = (tasks ?? []).map((t) => t.id);
    const { data: blocks } = await supabase
      .from('schedule_blocks')
      .select('task_id, scheduled_start, scheduled_end')
      .in('task_id', taskIds.length > 0 ? taskIds : ['none']);

    const blockMap = new Map(
      (blocks ?? []).map((b) => [b.task_id, { start: b.scheduled_start, end: b.scheduled_end }]),
    );

    // Count completed today
    const { count: completedToday } = await supabase
      .from('tasks')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .gte('completed_at', `${targetDate}T00:00:00`)
      .lt('completed_at', `${targetDate}T23:59:59`);

    const { count: totalCount } = await supabase
      .from('tasks')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .not('status', 'eq', 'archived');

    const taskSummaries = (tasks ?? []).map((task) => {
      const block = blockMap.get(task.id);
      return {
        id: task.id,
        title: task.title,
        estimated_minutes: task.estimated_minutes,
        priority: task.priority,
        status: task.status,
        scheduled_start: block?.start ?? null,
        scheduled_end: block?.end ?? null,
      };
    });

    const focusCount = view === 'focus' ? taskSummaries.length : Math.min(3, taskSummaries.length);

    return NextResponse.json({
      tasks: taskSummaries,
      total_count: totalCount ?? 0,
      focus_count: focusCount,
      completed_today: completedToday ?? 0,
      positive_message: (completedToday ?? 0) >= 3 ? getRandomPositiveMessage() : null,
    });
  } catch {
    return NextResponse.json(
      createApiError('INTERNAL_ERROR', '서버 내부 오류가 발생했습니다.'),
      { status: 500 },
    );
  }
}

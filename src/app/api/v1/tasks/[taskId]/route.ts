import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { updateTaskSchema } from '@/lib/validations/schemas';
import { createApiError, formatZodErrors, todayDateString } from '@/lib/utils';
import { deleteEvent } from '@/lib/google-calendar/client';
import { getRandomPositiveMessage } from '@/lib/messages/positive';

// PATCH /api/v1/tasks/[taskId] - Update Task Status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> },
) {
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

    const { taskId } = await params;
    const body = await request.json();
    const result = updateTaskSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        createApiError('VALIDATION_ERROR', '잘못된 status 값입니다.', formatZodErrors(result.error.issues)),
        { status: 400 },
      );
    }

    const { status } = result.data;

    // Verify task exists and belongs to user
    const { data: existingTask, error: findError } = await supabase
      .from('tasks')
      .select('id, user_id, status')
      .eq('id', taskId)
      .single();

    if (findError || !existingTask) {
      return NextResponse.json(
        createApiError('NOT_FOUND', '태스크를 찾을 수 없습니다.'),
        { status: 404 },
      );
    }

    if (existingTask.user_id !== user.id) {
      return NextResponse.json(
        createApiError('FORBIDDEN', '이 태스크에 접근할 권한이 없습니다.'),
        { status: 403 },
      );
    }

    const now = new Date().toISOString();
    const updateData: Record<string, unknown> = { status };

    if (status === 'completed') {
      updateData.completed_at = now;

      // Release calendar event
      const { data: block } = await supabase
        .from('schedule_blocks')
        .select('calendar_event_id')
        .eq('task_id', taskId)
        .single();

      if (block?.calendar_event_id) {
        try {
          await deleteEvent(user.id, 'primary', block.calendar_event_id);
        } catch {
          // Best-effort cleanup
        }
      }

      // Remove schedule block
      await supabase.from('schedule_blocks').delete().eq('task_id', taskId);
    } else if (status === 'archived') {
      // Remove schedule block on archive
      const { data: block } = await supabase
        .from('schedule_blocks')
        .select('calendar_event_id')
        .eq('task_id', taskId)
        .single();

      if (block?.calendar_event_id) {
        try {
          await deleteEvent(user.id, 'primary', block.calendar_event_id);
        } catch {
          // Best-effort cleanup
        }
      }

      await supabase.from('schedule_blocks').delete().eq('task_id', taskId);
    }

    const { error: updateError } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', taskId);

    if (updateError) {
      return NextResponse.json(
        createApiError('INTERNAL_ERROR', '태스크 업데이트 중 오류가 발생했습니다.'),
        { status: 500 },
      );
    }

    // Check if all 3 focus tasks are completed today -> positive message
    let positiveMessage: string | null = null;
    if (status === 'completed') {
      const today = todayDateString();
      const { count: completedToday } = await supabase
        .from('tasks')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .gte('completed_at', `${today}T00:00:00`)
        .lt('completed_at', `${today}T23:59:59`);

      if ((completedToday ?? 0) >= 3) {
        positiveMessage = getRandomPositiveMessage();
      }
    }

    return NextResponse.json({
      id: taskId,
      status,
      completed_at: status === 'completed' ? now : null,
      archived_at: status === 'archived' ? now : null,
      positive_message: positiveMessage,
      rescheduled_tasks: [],
    });
  } catch {
    return NextResponse.json(
      createApiError('INTERNAL_ERROR', '서버 내부 오류가 발생했습니다.'),
      { status: 500 },
    );
  }
}

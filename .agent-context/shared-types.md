# Calmday Shared Types

**기반 문서:** PRD-FINAL.md Section 11 (Data Model) + Section 10 (API Specifications)
**생성일:** 2026-02-16

---

## Enum / Union Types

```typescript
// 태스크 우선순위
type Priority = 'high' | 'medium' | 'low';

// 태스크 상태
type TaskStatus = 'pending' | 'scheduled' | 'completed' | 'rescheduled' | 'archived';

// 사용자 기능 모드 (MVP에서 'basic' 고정)
type FeatureMode = 'basic' | 'advanced';

// 캘린더 동기화 상태
type CalendarSyncStatus = 'active' | 'disconnected' | 'error';

// 업무 유형
type WorkType = 'freelancer' | 'employee' | 'student' | 'other';

// 도구 숙련도
type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

// 요일
type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

// 태스크 목록 뷰 타입
type TaskView = 'focus' | 'all';
```

---

## Entity Interfaces

### User

```typescript
interface User {
  id: string;                         // UUID, PK
  email: string;                      // 로그인 이메일 (Google OAuth), max 255자
  name: string;                       // 사용자 이름, max 100자
  google_calendar_token: string | null; // Google Calendar OAuth 토큰 (암호화 저장)
  work_hours_start: string | null;    // 근무 시작 시간 (HH:mm, 기본 "09:00")
  work_hours_end: string | null;      // 근무 종료 시간 (HH:mm, 기본 "18:00")
  work_days: string | null;           // 근무 요일 (e.g., "mon,tue,wed,thu,fri")
  feature_mode: FeatureMode;          // MVP에서 'basic' 고정
  onboarding_completed: boolean;      // 온보딩 완료 여부 (기본: false)
  created_at: string;                 // ISO 8601 datetime
  updated_at: string;                 // ISO 8601 datetime
}
```

### Task

```typescript
interface Task {
  id: string;                         // UUID, PK
  user_id: string;                    // FK -> User.id
  title: string;                      // 태스크 제목, max 500자
  estimated_minutes: number;          // 예상 소요 시간 (분 단위)
  priority: Priority;                 // 우선순위 (기본: 'medium')
  status: TaskStatus;                 // 태스크 상태
  due_date: string | null;            // 마감일 ISO date (선택)
  auto_schedule: boolean;             // AI 자동 배치 여부 (기본: true)
  completed_at: string | null;        // 완료 일시 ISO 8601 datetime
  created_at: string;                 // ISO 8601 datetime
  updated_at: string;                 // ISO 8601 datetime
}
```

### ScheduleBlock

```typescript
interface ScheduleBlock {
  id: string;                         // UUID, PK
  task_id: string;                    // FK -> Task.id
  user_id: string;                    // FK -> User.id
  scheduled_start: string;            // 배치된 시작 시간 ISO 8601 datetime
  scheduled_end: string;              // 배치된 종료 시간 ISO 8601 datetime
  calendar_event_id: string | null;   // Google Calendar 이벤트 ID
  is_rescheduled: boolean;            // 재조정 여부 (기본: false)
  reschedule_count: number;           // 재조정 횟수 (기본: 0)
  created_at: string;                 // ISO 8601 datetime
  updated_at: string;                 // ISO 8601 datetime
}
```

### CalendarSync

```typescript
interface CalendarSync {
  id: string;                         // UUID, PK
  user_id: string;                    // FK -> User.id
  calendar_id: string;                // Google Calendar ID (e.g., "primary")
  sync_token: string | null;          // Google Calendar 증분 동기화 토큰
  last_synced_at: string | null;      // 마지막 동기화 시간 ISO 8601 datetime
  status: CalendarSyncStatus;         // 동기화 상태
  created_at: string;                 // ISO 8601 datetime
  updated_at: string;                 // ISO 8601 datetime
}
```

---

## DTO Types

### Create DTOs

```typescript
// 태스크 생성 DTO
interface CreateTaskDto {
  title: string;
  estimated_minutes: number;
  priority?: Priority;               // 기본: 'medium'
  due_date?: string;                 // ISO date
  auto_schedule?: boolean;           // 기본: true
}

// 온보딩 설정 저장 DTO
interface SaveOnboardingDto {
  work_type: WorkType;
  work_hours: {
    start: string;                   // HH:mm
    end: string;                     // HH:mm
    days: DayOfWeek[];
  };
  calendar_connected: boolean;
  experience_level: ExperienceLevel;
}

// 캘린더 동기화 요청 DTO
interface SyncCalendarDto {
  calendar_id: string;               // 기본: "primary"
  sync_token?: string;
}
```

### Update DTOs

```typescript
// 태스크 상태 업데이트 DTO
interface UpdateTaskStatusDto {
  status: 'completed' | 'pending' | 'archived';
}
```

---

## API Response Types

### 공통

```typescript
interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}
```

### API-001: 태스크 생성 응답

```typescript
interface CreateTaskResponse {
  id: string;
  title: string;
  estimated_minutes: number;
  priority: Priority;
  due_date: string | null;
  status: 'scheduled' | 'pending';
  scheduled_start: string | null;
  scheduled_end: string | null;
  calendar_event_id: string | null;
  created_at: string;
}
```

### API-002: 태스크 목록 조회 응답

```typescript
interface TaskSummary {
  id: string;
  title: string;
  estimated_minutes: number;
  priority: Priority;
  status: TaskStatus;
  scheduled_start: string | null;
  scheduled_end: string | null;
}

interface GetTasksResponse {
  tasks: TaskSummary[];
  total_count: number;
  focus_count: number;
  completed_today: number;
  positive_message: string | null;
}
```

### API-003: 태스크 상태 업데이트 응답

```typescript
interface RescheduledTask {
  task_id: string;
  old_start: string;
  new_start: string;
  reason: string;
}

interface UpdateTaskResponse {
  id: string;
  status: 'completed' | 'pending' | 'archived';
  completed_at: string | null;
  archived_at: string | null;
  positive_message: string | null;
  rescheduled_tasks: RescheduledTask[];
}
```

### API-004: 캘린더 동기화 응답

```typescript
interface SyncCalendarResponse {
  synced_events: number;
  conflicts_resolved: number;
  rescheduled_tasks: RescheduledTask[];
  next_sync_token: string;
}
```

### API-005: 온보딩 설정 저장 응답

```typescript
interface SaveOnboardingResponse {
  user_id: string;
  onboarding_completed: boolean;
  feature_mode: 'basic';
  work_hours: {
    start: string;
    end: string;
    days: DayOfWeek[];
  };
}
```

---

## Database-TypeScript 매핑 참고

| DB 타입 | TypeScript 타입 | 비고 |
|---------|-----------------|------|
| UUID | `string` | crypto.randomUUID() |
| VARCHAR(n) | `string` | 최대 길이 유효성 검사 필요 |
| TEXT | `string` | 길이 제한 없음 |
| INTEGER | `number` | |
| BOOLEAN | `boolean` | |
| DATE | `string` | ISO date format "YYYY-MM-DD" |
| TIME | `string` | "HH:mm" format |
| TIMESTAMP | `string` | ISO 8601 format |
| ENUM | union type | e.g., `'high' \| 'medium' \| 'low'` |

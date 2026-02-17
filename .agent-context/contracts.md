# Calmday API Contracts

**기반 문서:** PRD-FINAL.md Section 10 (API Specifications)
**생성일:** 2026-02-16
**인증 방식:** Supabase Auth + JWT (Bearer Token)

---

## 공통 사항

### 인증

모든 API 요청에는 `Authorization: Bearer <jwt_token>` 헤더가 필요하다. JWT는 Supabase Auth에서 발급하며, Access Token 만료 시간은 1시간이다.

```typescript
// 인증 헤더
interface AuthHeaders {
  Authorization: `Bearer ${string}`;
  'Content-Type'?: 'application/json';
}
```

### Base URL

```
/api/v1
```

### 공통 에러 응답

```typescript
interface ApiError {
  error: {
    code: string;         // 에러 코드 (e.g., "VALIDATION_ERROR")
    message: string;      // 사람이 읽을 수 있는 에러 메시지
    details?: Record<string, string[]>; // 필드별 유효성 검사 에러 (선택)
  };
}
```

### HTTP 상태 코드 표준

| 코드 | 의미 | 사용 시점 |
|------|------|----------|
| 200 | OK | 조회/수정 성공 |
| 201 | Created | 리소스 생성 성공 |
| 400 | Bad Request | 입력값 누락 또는 형식 오류 |
| 401 | Unauthorized | JWT 토큰 없음/만료/유효하지 않음 |
| 403 | Forbidden | 권한 없음 (다른 사용자 리소스 접근) |
| 404 | Not Found | 리소스 존재하지 않음 |
| 422 | Unprocessable Entity | 비즈니스 로직 오류 (e.g., 빈 시간 없음) |
| 500 | Internal Server Error | 서버 내부 오류 |
| 502 | Bad Gateway | 외부 API(Google Calendar) 응답 오류 |

---

## API-001: 태스크 생성

- **Method:** `POST`
- **Path:** `/api/v1/tasks`
- **Description:** 새 태스크를 생성하고, AI 자동 배치가 활성화된 경우 Google Calendar 빈 시간 중 가장 빠른 시간대에 타임블로킹한다.
- **관련 FR:** FR-001

### Request

```typescript
interface CreateTaskRequest {
  title: string;              // 태스크 제목 (필수, 1-500자)
  estimated_minutes: number;  // 예상 소요 시간 (필수, 30분 단위, 최소 30, 최대 480)
  priority: 'high' | 'medium' | 'low'; // 우선순위 (기본: 'medium')
  due_date?: string;          // 마감일 ISO date (선택, e.g., "2026-02-20")
  auto_schedule?: boolean;    // AI 자동 배치 여부 (기본: true)
}
```

### Response (201 Created)

```typescript
interface CreateTaskResponse {
  id: string;                    // UUID
  title: string;
  estimated_minutes: number;
  priority: 'high' | 'medium' | 'low';
  due_date: string | null;
  status: 'scheduled' | 'pending'; // auto_schedule=true면 scheduled, false면 pending
  scheduled_start: string | null;  // ISO 8601 datetime (auto_schedule=false면 null)
  scheduled_end: string | null;    // ISO 8601 datetime
  calendar_event_id: string | null;
  created_at: string;             // ISO 8601 datetime
}
```

### Error Responses

```typescript
// 400 Bad Request - 필수 필드 누락
{
  error: {
    code: "VALIDATION_ERROR",
    message: "필수 필드가 누락되었습니다.",
    details: {
      title: ["제목은 필수입니다."],
      estimated_minutes: ["예상 소요 시간은 필수입니다."]
    }
  }
}

// 401 Unauthorized
{
  error: {
    code: "UNAUTHORIZED",
    message: "유효하지 않은 인증 토큰입니다."
  }
}

// 422 Unprocessable Entity - 빈 시간 없음
{
  error: {
    code: "NO_AVAILABLE_SLOT",
    message: "마감일 내에 배치 가능한 빈 시간이 없습니다.",
    details: {
      due_date: ["2026-02-20까지 60분 블록을 배치할 수 있는 시간이 없습니다."]
    }
  }
}
```

---

## API-002: 태스크 목록 조회

- **Method:** `GET`
- **Path:** `/api/v1/tasks`
- **Description:** 사용자의 태스크 목록을 조회한다. 오늘의 포커스 뷰(상위 3개) 또는 전체 목록을 반환한다.
- **관련 FR:** FR-002

### Request

```typescript
interface GetTasksQuery {
  view: 'focus' | 'all';     // 뷰 타입 (필수)
  date?: string;              // 조회 날짜 ISO date (기본: 오늘, e.g., "2026-02-17")
}
```

### Response (200 OK)

```typescript
interface GetTasksResponse {
  tasks: TaskSummary[];
  total_count: number;         // 전체 태스크 수
  focus_count: number;         // 오늘의 포커스 태스크 수 (최대 3)
  completed_today: number;     // 오늘 완료한 태스크 수
  positive_message: string | null; // 3개 모두 완료 시 긍정 메시지
}

interface TaskSummary {
  id: string;
  title: string;
  estimated_minutes: number;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'scheduled' | 'completed' | 'rescheduled' | 'archived';
  scheduled_start: string | null;
  scheduled_end: string | null;
}
```

### Error Responses

```typescript
// 400 Bad Request - 잘못된 view 파라미터
{
  error: {
    code: "VALIDATION_ERROR",
    message: "잘못된 view 파라미터입니다.",
    details: {
      view: ["'focus' 또는 'all' 중 하나를 선택해야 합니다."]
    }
  }
}
```

---

## API-003: 태스크 상태 업데이트

- **Method:** `PATCH`
- **Path:** `/api/v1/tasks/{taskId}`
- **Description:** 태스크의 상태를 업데이트한다. 완료 시 캘린더 이벤트를 해제하고, 오늘의 3개 모두 완료 시 긍정 메시지를 반환한다. `archived` 상태로 소프트 삭제를 지원한다.
- **관련 FR:** FR-001, FR-002

### Request

```typescript
interface UpdateTaskRequest {
  status: 'completed' | 'pending' | 'archived'; // 변경할 상태
}

// Path parameter
interface UpdateTaskParams {
  taskId: string; // UUID
}
```

### Response (200 OK)

```typescript
interface UpdateTaskResponse {
  id: string;
  status: 'completed' | 'pending' | 'archived';
  completed_at: string | null;   // status='completed'일 때 ISO 8601 datetime
  archived_at: string | null;    // status='archived'일 때 ISO 8601 datetime
  positive_message: string | null; // 오늘 3개 모두 완료 시 긍정 메시지
  rescheduled_tasks: RescheduledTask[];
}

interface RescheduledTask {
  task_id: string;
  old_start: string;  // ISO 8601 datetime
  new_start: string;  // ISO 8601 datetime
  reason: string;
}
```

### Error Responses

```typescript
// 400 Bad Request - 잘못된 status 값
{
  error: {
    code: "VALIDATION_ERROR",
    message: "잘못된 status 값입니다.",
    details: {
      status: ["'completed', 'pending', 'archived' 중 하나를 선택해야 합니다."]
    }
  }
}

// 404 Not Found
{
  error: {
    code: "NOT_FOUND",
    message: "태스크를 찾을 수 없습니다."
  }
}
```

---

## API-004: 캘린더 동기화

- **Method:** `POST`
- **Path:** `/api/v1/calendar/sync`
- **Description:** Google Calendar와 동기화하여 최신 이벤트를 가져오고, 충돌하는 태스크를 자동 재조정한다. 앱 접근 시 자동 호출되거나 사용자가 수동 트리거한다.
- **관련 FR:** FR-001

### Request

```typescript
interface SyncCalendarRequest {
  calendar_id: string;        // Google Calendar ID (기본: "primary")
  sync_token?: string;        // 증분 동기화 토큰 (이전 동기화에서 받은 값)
}
```

### Response (200 OK)

```typescript
interface SyncCalendarResponse {
  synced_events: number;       // 동기화된 이벤트 수
  conflicts_resolved: number;  // 해결된 충돌 수
  rescheduled_tasks: RescheduledTask[];
  next_sync_token: string;     // 다음 증분 동기화용 토큰
}

// RescheduledTask는 API-003에서 정의한 것과 동일
```

### Error Responses

```typescript
// 401 Unauthorized - Google OAuth 토큰 만료
{
  error: {
    code: "GOOGLE_TOKEN_EXPIRED",
    message: "Google Calendar 인증이 만료되었습니다. 다시 연결해주세요."
  }
}

// 403 Forbidden - 캘린더 접근 권한 없음
{
  error: {
    code: "CALENDAR_ACCESS_DENIED",
    message: "캘린더 접근 권한이 없습니다."
  }
}

// 502 Bad Gateway - Google Calendar API 오류
{
  error: {
    code: "EXTERNAL_API_ERROR",
    message: "Google Calendar API 응답 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
  }
}
```

---

## API-005: 온보딩 설정 저장

- **Method:** `POST`
- **Path:** `/api/v1/users/onboarding`
- **Description:** 온보딩 위자드 응답을 저장하고, 초기 사용자 프로필(근무 시간)을 설정한다. feature_mode는 MVP에서 'basic' 고정.
- **관련 FR:** FR-003

### Request

```typescript
interface SaveOnboardingRequest {
  work_type: 'freelancer' | 'employee' | 'student' | 'other'; // 업무 유형
  work_hours: {
    start: string;           // HH:mm 형식 (e.g., "09:00")
    end: string;             // HH:mm 형식 (e.g., "18:00")
    days: DayOfWeek[];       // 근무 요일
  };
  calendar_connected: boolean;  // 캘린더 연결 여부
  experience_level: 'beginner' | 'intermediate' | 'advanced'; // 도구 숙련도
}

type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
```

### Response (200 OK)

```typescript
interface SaveOnboardingResponse {
  user_id: string;
  onboarding_completed: boolean; // 항상 true
  feature_mode: 'basic';         // MVP에서 고정
  work_hours: {
    start: string;
    end: string;
    days: DayOfWeek[];
  };
}
```

### Error Responses

```typescript
// 400 Bad Request - 필수 필드 누락 또는 잘못된 형식
{
  error: {
    code: "VALIDATION_ERROR",
    message: "필수 필드가 누락되었거나 형식이 잘못되었습니다.",
    details: {
      work_hours: ["시작 시간은 HH:mm 형식이어야 합니다."]
    }
  }
}
```

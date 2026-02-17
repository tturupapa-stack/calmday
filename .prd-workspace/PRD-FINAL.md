---
status: APPROVED
version: FINAL
approved_date: 2026-02-16
mvp_limits:
  features: 3
  apis: 5
  screens: 4
  entities: 4
final_score: 99/100
---

# Calmday MVP PRD FINAL

**작성일:** 2026-02-16
**버전:** FINAL
**상태:** APPROVED
**기반 문서:** scope.md, product-brief.md, pain-points.md, competitor-analysis.md, business-model.md, business-plan.md
**피드백 반영:** feedback-v1.md (5건 반영 완료)

---

## 1. Executive Summary

Calmday는 태스크를 캘린더에 AI로 자동 배치하고, 밀린 일은 빨간 경고 대신 조용히 재조정하는 "불안 없는 AI 스케줄러"이다. $10/월 가격대에서 AI 자동화 + 감정 케어 + 5분 온보딩을 결합하여 기존 시장의 빈 교차점을 차지한다. MVP는 솔로 파운더가 8주 내 개발하며, 핵심 기능 3개, 화면 4개, API 5개, 엔티티 4개로 구성된다.

---

## 2. Problem Statement

개인 태스크/스케줄 관리 도구가 오히려 사용자의 생산성과 정신 건강을 악화시키고 있다.

### 문제 1: 태스크와 캘린더의 단절 (페인 포인트 종합 12/12점)

대부분의 태스크 관리 앱은 캘린더와 분리되어 있어, 타임블로킹에 매일 아침 15분 이상의 수동 작업이 필요하다. 기존 해결책(Motion $29/월, Reclaim AI $8/월)은 비싸거나 학습곡선이 2-4주 소요된다.

> "Editing tasks directly inside the calendar is limited to dragging timelines or changing dates... you still don't get execution features." -- Todoist 사용자

### 문제 2: 밀린 태스크로 인한 불안 (종합 11/12점)

태스크 매니저가 빨간 뱃지와 마감일 강조로 불안감을 유발하여, 사용자가 앱 자체를 회피하게 만든다. 경쟁사 중 이 문제를 정면 해결하는 제품이 없다.

> "Your working memory can only hold 4-7 items simultaneously. When you have 43 to-dos, your brain can't even load the list." -- Runn 인지 과학 보고서

### 문제 3: 과도한 복잡성 (종합 11/12점)

Notion G2 리뷰 5,773개 중 1,050개(18%)가 학습 곡선을 단점으로 지적. Motion은 가치 체감까지 2-4주 소요. 강력한 도구는 너무 복잡하고, 단순한 도구는 기능이 부족한 딜레마가 존재한다.

---

## 3. Goals & Success Metrics

### 목표

1. **PMF 검증**: "높은 자동화 + 낮은 복잡성 + 감정 케어" 교차점에서 제품-시장 적합성을 Month 3까지 검증한다.
2. **손익분기 도달**: Month 6까지 유료 128명, MRR $1,280을 달성하여 월간 손익분기에 도달한다.

### 핵심 지표

| 지표 | 목표값 | 측정 시점 | 측정 방법 |
|------|--------|----------|----------|
| 무료->유료 전환율 | > 5% | Month 3 | 코호트 분석 |
| DAU/MAU | > 30% | Week 4+ | 앱 분석 (PostHog) |
| AI 스케줄링 주간 사용률 | > 60% | Month 3 (Pro 유저) | 이벤트 트래킹 |
| Sean Ellis 테스트 "매우 실망" | > 40% | Month 3 | 인앱 서베이 |

---

## 4. User Persona

### 김지민 (32세, 프리랜서 UX 디자이너)

| 항목 | 내용 |
|------|------|
| **현재 도구** | Todoist Pro($5/월) + Google Calendar 병행 |
| **과거 시도** | Motion 2주 체험 -> "$29/월 부담"으로 이탈 |
| **일상 습관** | 매일 아침 15분 수동 타임블로킹 |
| **핵심 불만** | 밀린 태스크의 빨간 뱃지에 앱 열기를 회피하기 시작 |
| **원하는 것** | "일정을 짜주되, 밀리면 판단하지 않는 도구. 5분 안에 쓸 수 있어야 하고, 월 $10 이내." |

---

## 5. User Stories

```
US-001: As a 프리랜서, I want 태스크를 만들면 캘린더 빈 시간에 자동 배치되길, so that 매일 아침 15분 수동 타임블로킹을 하지 않아도 된다.
Acceptance Criteria:
- [ ] 태스크 생성 시 제목, 예상 소요 시간(30분 단위)을 입력할 수 있다
- [ ] Google Calendar에서 빈 시간을 탐색하여 가장 빠른 시간대에 자동 배치한다
- [ ] 캘린더 이벤트(미팅 등) 변경 시 다음 동기화에서 영향받는 태스크가 재조정된다
```

```
US-002: As a 밀린 태스크에 불안을 느끼는 사용자, I want 오늘 집중할 3가지만 보이는 포커스 뷰를, so that 43개 할 일 목록에 압도당하지 않고 하루를 시작할 수 있다.
Acceptance Criteria:
- [ ] 전체 태스크 목록 대신 오늘의 상위 3개 태스크만 포커스 뷰로 표시된다
- [ ] 밀린 태스크는 빨간 뱃지 없이 다음 빈 시간으로 자동 재배치된다
- [ ] 3개 모두 완료 시 사전 정의된 긍정 프레이밍 메시지가 표시된다
```

```
US-003: As a 복잡한 도구에 지친 사용자, I want 3-5개 질문만으로 온보딩이 완료되길, so that 5분 안에 앱을 사용할 수 있다.
Acceptance Criteria:
- [ ] 최초 가입 시 3-5개 질문(업무 유형, 근무 시간, 캘린더 연결)으로 초기 설정이 완료된다
- [ ] 기본 모드(단순 체크리스트 + 캘린더)로 시작한다
- [ ] 모든 사용자는 'basic' 모드로 시작하며, 점진적 기능 노출은 v1.1에서 제공한다
```

```
US-004: As a Google Calendar 사용자, I want 내 캘린더를 연결하면 기존 일정이 반영되길, so that 별도 설정 없이 빈 시간 기반으로 태스크가 배치된다.
Acceptance Criteria:
- [ ] Google OAuth로 캘린더를 연결할 수 있다
- [ ] 기존 캘린더 이벤트(미팅, 개인 일정)가 "사용 중" 시간으로 인식된다
- [ ] 태스크는 "사용 중" 시간을 피해서만 배치된다
```

---

## 6. Functional Requirements

```
FR-001: AI 자동 타임블로킹
- 설명: 태스크 생성 시 예상 소요 시간을 기반으로 Google Calendar의 빈 시간을 탐색하여 가장 빠른 시간대에 자동 배치한다. 캘린더 이벤트 변경 시 다음 동기화에서 영향받는 태스크를 재조정한다.
- MVP 알고리즘 제약: 빈 시간 중 가장 빠른 시간에 배치(earliest available slot). 우선순위/에너지 레벨 기반 최적화는 v1.1.
- 입력: 태스크(제목, 예상 소요 시간, 우선순위), 사용자 캘린더 데이터, 근무 시간 설정
- 출력: Google Calendar에 생성된 타임블록 이벤트, 재조정된 스케줄
- 관련 US: US-001, US-004
```

```
FR-002: 감정 케어 시스템
- 설명: "오늘의 3가지" 포커스 뷰로 전체 목록 대신 3개만 표시한다. 밀린 태스크는 빨간 뱃지 없이 다음 빈 시간으로 자동 재배치하고, 완료 시 긍정 프레이밍 메시지를 표시한다.
- 긍정 메시지 방식: 사전 정의된 메시지 풀(10-20개)에서 랜덤 선택. AI 생성은 v1.1로 연기.
- 입력: 오늘의 태스크 목록, 완료/미완료 상태, 현재 시간
- 출력: 포커스 뷰(상위 3개 태스크), 재배치된 밀린 태스크, 긍정 메시지
- 관련 US: US-002
```

```
FR-003: 점진적 복잡도
- 설명: 3-5개 질문 온보딩 위자드로 초기 설정을 완료하고, 기본 모드(단순)로 시작한다.
- MVP 범위: 온보딩 위자드 + 기본 모드('basic') 고정. 사용 패턴 기반 점진적 기능 노출은 v1.1로 연기.
- 입력: 온보딩 응답(업무 유형, 근무 시간, 캘린더 선택)
- 출력: 초기 설정 프로필
- 관련 US: US-003
```

---

## 7. Non-Functional Requirements

### 성능
- 태스크 생성 -> 캘린더 배치: 3초 이내 응답
- 페이지 로드 시간: 2초 이내 (LCP 기준)
- 동시 사용자 100명 지원 (MVP 기준)

### 보안
- Google OAuth 2.0을 통한 캘린더 접근 (최소 권한 원칙)
- 사용자 데이터 암호화 (전송 중 TLS 1.3, 저장 시 AES-256)
- JWT 기반 인증, Access Token 만료 1시간

### 가용성
- 가용률 99.5% (MVP 기준)
- 데이터 일일 자동 백업

---

## 8. Technical Requirements

| 구성 | 기술 | 근거 |
|------|------|------|
| **프론트엔드** | Next.js 14+ (App Router) | SSR + 빠른 초기 로드, 솔로 파운더 풀스택 효율 |
| **백엔드 API** | Next.js API Routes (Route Handlers) | 프론트와 동일 스택, 배포 단순화 |
| **데이터베이스** | PostgreSQL (Supabase) | 관계형 데이터, 실시간 구독, Auth 내장 |
| **AI** | OpenAI GPT-4o / Claude API | 스케줄링 최적화 (v1.1), 긍정 메시지 생성 (v1.1) |
| **캘린더 연동** | Google Calendar API v3 | OAuth 2.0, 이벤트 CRUD |
| **인증** | Supabase Auth (Google OAuth) | 캘린더 연동과 동시 처리 |
| **호스팅** | Vercel | Next.js 최적화, 자동 배포 |
| **모니터링** | PostHog + Sentry | 이벤트 트래킹 + 에러 모니터링 |

### 캘린더 동기화 방식 (MVP)

웹훅 없이 다음 2가지 방식으로 동기화한다:
1. **앱 접근 시 자동 동기화**: 사용자가 앱에 접근할 때 자동으로 Google Calendar과 동기화
2. **수동 동기화 버튼**: 사용자가 명시적으로 동기화를 트리거

실시간 웹훅 기반 동기화는 v1.1로 연기한다.

---

## 9. UI/UX Requirements

### 화면 1: 온보딩 위자드

- **목적**: 3-5개 질문으로 초기 설정 완료 (5분 이내)
- **핵심 요소**:
  - 스텝 인디케이터 (현재 단계 / 전체 단계)
  - 질문 카드: 업무 유형 선택, 근무 시간 설정, Google Calendar 연결
  - 각 질문은 단일 선택 또는 간단한 입력
  - "건너뛰기" 옵션 (모든 질문 선택 사항)
  - 마지막 단계에서 설정 요약 + "시작하기" 버튼

### 화면 2: 오늘의 포커스 뷰 (메인 대시보드)

- **목적**: 오늘 집중할 3개 태스크 + 캘린더 사이드바
- **핵심 요소**:
  - 상단: 인사 메시지 + 오늘 날짜
  - 중앙: "오늘의 3가지" 카드 (체크박스 + 태스크명 + 예상 시간)
  - 우측 사이드바: 오늘의 타임라인 (캘린더 블록 시각화)
  - 하단: "태스크 추가" 버튼
  - 완료 시 긍정 프레이밍 메시지 영역 (사전 정의 메시지 풀에서 랜덤 선택)
  - 모바일: 사이드바 -> 탭 전환

### 화면 3: 태스크 생성/편집 모달

- **목적**: 빠른 태스크 입력 + AI 타임블로킹 트리거
- **핵심 요소**:
  - 태스크 제목 입력 필드
  - 예상 소요 시간 선택 (30분 / 1시간 / 1.5시간 / 2시간 / 직접 입력)
  - 우선순위 선택 (높음 / 보통 / 낮음)
  - 마감일 선택 (선택 사항)
  - "AI 자동 배치" 토글 (기본 ON)
  - 저장 시 AI가 캘린더에 자동 배치

### 화면 4: 캘린더 주간 뷰

- **목적**: 주간 일정 + 태스크 블록 통합 시각화
- **핵심 요소**:
  - 주간 캘린더 그리드 (시간축)
  - 기존 캘린더 이벤트 (회색/연한 색)
  - AI 배치된 태스크 블록 (브랜드 컬러, 구분 표시)
  - 태스크 블록 클릭 -> 상세/편집
  - 드래그 앤 드롭 수동 조정 가능

---

## 10. API Specifications

### API-001: 태스크 생성
- **Method**: POST
- **Path**: `/api/v1/tasks`
- **Description**: 새 태스크를 생성하고, AI 자동 배치가 활성화된 경우 Google Calendar 빈 시간 중 가장 빠른 시간대에 타임블로킹한다.
- **Request**:
  - Headers: `Authorization: Bearer <token>`, `Content-Type: application/json`
  - Body:
    ```json
    {
      "title": "디자인 시안 피드백 작성",
      "estimated_minutes": 60,
      "priority": "high",
      "due_date": "2026-02-20",
      "auto_schedule": true
    }
    ```
- **Response (201)**:
  ```json
  {
    "id": "uuid-1234",
    "title": "디자인 시안 피드백 작성",
    "estimated_minutes": 60,
    "priority": "high",
    "due_date": "2026-02-20",
    "status": "scheduled",
    "scheduled_start": "2026-02-17T10:00:00+09:00",
    "scheduled_end": "2026-02-17T11:00:00+09:00",
    "calendar_event_id": "gcal-event-5678",
    "created_at": "2026-02-16T18:30:00+09:00"
  }
  ```
- **Error Codes**:
  - 400: Bad Request - `title` 또는 `estimated_minutes` 누락
  - 401: Unauthorized - 유효하지 않은 토큰
  - 422: Unprocessable Entity - 빈 시간 없음 (마감일 내 배치 불가)
  - 500: Internal Server Error
- **관련 FR**: FR-001

### API-002: 태스크 목록 조회
- **Method**: GET
- **Path**: `/api/v1/tasks`
- **Description**: 사용자의 태스크 목록을 조회한다. 오늘의 포커스 뷰(상위 3개) 또는 전체 목록을 반환한다.
- **Request**:
  - Headers: `Authorization: Bearer <token>`
  - Query Params: `view=focus|all`, `date=2026-02-17`
- **Response (200)**:
  ```json
  {
    "tasks": [
      {
        "id": "uuid-1234",
        "title": "디자인 시안 피드백 작성",
        "estimated_minutes": 60,
        "priority": "high",
        "status": "scheduled",
        "scheduled_start": "2026-02-17T10:00:00+09:00",
        "scheduled_end": "2026-02-17T11:00:00+09:00"
      }
    ],
    "total_count": 12,
    "focus_count": 3,
    "completed_today": 1,
    "positive_message": null
  }
  ```
- **Error Codes**:
  - 400: Bad Request - 잘못된 `view` 파라미터
  - 401: Unauthorized - 유효하지 않은 토큰
  - 500: Internal Server Error
- **관련 FR**: FR-002

### API-003: 태스크 상태 업데이트
- **Method**: PATCH
- **Path**: `/api/v1/tasks/{taskId}`
- **Description**: 태스크의 상태를 업데이트한다. 완료 시 캘린더 이벤트를 해제하고, 오늘의 3개 모두 완료 시 긍정 메시지를 반환한다. `status: "archived"`로 소프트 삭제를 지원한다.
- **Request**:
  - Headers: `Authorization: Bearer <token>`, `Content-Type: application/json`
  - Body:
    ```json
    {
      "status": "completed"
    }
    ```
  - 지원되는 status 값: `"completed"`, `"pending"`, `"archived"`
- **Response (200)**:
  ```json
  {
    "id": "uuid-1234",
    "status": "completed",
    "completed_at": "2026-02-17T10:45:00+09:00",
    "positive_message": "오늘 3개 모두 완료! 충분히 잘 했습니다 :-)",
    "rescheduled_tasks": []
  }
  ```
- **Response (200) - archived**:
  ```json
  {
    "id": "uuid-1234",
    "status": "archived",
    "archived_at": "2026-02-17T10:45:00+09:00",
    "positive_message": null,
    "rescheduled_tasks": []
  }
  ```
- **Error Codes**:
  - 400: Bad Request - 잘못된 `status` 값
  - 401: Unauthorized - 유효하지 않은 토큰
  - 404: Not Found - 존재하지 않는 태스크
  - 500: Internal Server Error
- **관련 FR**: FR-001, FR-002

### API-004: 캘린더 동기화
- **Method**: POST
- **Path**: `/api/v1/calendar/sync`
- **Description**: Google Calendar와 동기화하여 최신 이벤트를 가져오고, 충돌하는 태스크를 자동 재조정한다. 앱 접근 시 자동 호출되거나 사용자가 수동 트리거한다.
- **Request**:
  - Headers: `Authorization: Bearer <token>`
  - Body:
    ```json
    {
      "calendar_id": "primary",
      "sync_token": "optional-incremental-sync-token"
    }
    ```
- **Response (200)**:
  ```json
  {
    "synced_events": 5,
    "conflicts_resolved": 2,
    "rescheduled_tasks": [
      {
        "task_id": "uuid-5678",
        "old_start": "2026-02-17T14:00:00+09:00",
        "new_start": "2026-02-17T16:00:00+09:00",
        "reason": "새 미팅과 시간 충돌"
      }
    ],
    "next_sync_token": "new-sync-token-abc"
  }
  ```
- **Error Codes**:
  - 401: Unauthorized - Google OAuth 토큰 만료
  - 403: Forbidden - 캘린더 접근 권한 없음
  - 502: Bad Gateway - Google Calendar API 응답 오류
  - 500: Internal Server Error
- **관련 FR**: FR-001

### API-005: 온보딩 설정 저장
- **Method**: POST
- **Path**: `/api/v1/users/onboarding`
- **Description**: 온보딩 위자드 응답을 저장하고, 초기 사용자 프로필(근무 시간)을 설정한다. feature_mode는 MVP에서 'basic' 고정.
- **Request**:
  - Headers: `Authorization: Bearer <token>`, `Content-Type: application/json`
  - Body:
    ```json
    {
      "work_type": "freelancer",
      "work_hours": {
        "start": "09:00",
        "end": "18:00",
        "days": ["mon", "tue", "wed", "thu", "fri"]
      },
      "calendar_connected": true,
      "experience_level": "intermediate"
    }
    ```
- **Response (200)**:
  ```json
  {
    "user_id": "uuid-user-001",
    "onboarding_completed": true,
    "feature_mode": "basic",
    "work_hours": {
      "start": "09:00",
      "end": "18:00",
      "days": ["mon", "tue", "wed", "thu", "fri"]
    }
  }
  ```
- **Error Codes**:
  - 400: Bad Request - 필수 필드 누락 또는 잘못된 시간 형식
  - 401: Unauthorized - 유효하지 않은 토큰
  - 500: Internal Server Error
- **관련 FR**: FR-003

---

## 11. Data Model

### Entity: User
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| id | UUID | Y | PK |
| email | VARCHAR(255) | Y | 로그인 이메일 (Google OAuth) |
| name | VARCHAR(100) | Y | 사용자 이름 |
| google_calendar_token | TEXT | N | Google Calendar OAuth 토큰 (암호화 저장) |
| work_hours_start | TIME | N | 근무 시작 시간 (기본 09:00) |
| work_hours_end | TIME | N | 근무 종료 시간 (기본 18:00) |
| work_days | VARCHAR(50) | N | 근무 요일 (예: "mon,tue,wed,thu,fri") |
| feature_mode | ENUM | Y | MVP에서 'basic' 고정. 'advanced'는 v1.1 |
| onboarding_completed | BOOLEAN | Y | 온보딩 완료 여부 (기본: false) |
| created_at | TIMESTAMP | Y | 가입일시 |
| updated_at | TIMESTAMP | Y | 최종 수정일시 |

관계: 1:N -> Task (한 사용자가 여러 태스크 보유)

### Entity: Task
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| id | UUID | Y | PK |
| user_id | UUID | Y | FK -> User.id |
| title | VARCHAR(500) | Y | 태스크 제목 |
| estimated_minutes | INTEGER | Y | 예상 소요 시간 (분 단위) |
| priority | ENUM | Y | 'high' / 'medium' / 'low' (기본: medium) |
| status | ENUM | Y | 'pending' / 'scheduled' / 'completed' / 'rescheduled' / 'archived' |
| due_date | DATE | N | 마감일 (선택 사항) |
| auto_schedule | BOOLEAN | Y | AI 자동 배치 여부 (기본: true) |
| completed_at | TIMESTAMP | N | 완료 일시 |
| created_at | TIMESTAMP | Y | 생성일시 |
| updated_at | TIMESTAMP | Y | 최종 수정일시 |

관계: N:1 -> User, 1:1 -> ScheduleBlock (스케줄된 경우)

### Entity: ScheduleBlock
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| id | UUID | Y | PK |
| task_id | UUID | Y | FK -> Task.id |
| user_id | UUID | Y | FK -> User.id |
| scheduled_start | TIMESTAMP | Y | 배치된 시작 시간 |
| scheduled_end | TIMESTAMP | Y | 배치된 종료 시간 |
| calendar_event_id | VARCHAR(255) | N | Google Calendar 이벤트 ID |
| is_rescheduled | BOOLEAN | Y | 재조정 여부 (기본: false) |
| reschedule_count | INTEGER | Y | 재조정 횟수 (기본: 0) |
| created_at | TIMESTAMP | Y | 생성일시 |
| updated_at | TIMESTAMP | Y | 최종 수정일시 |

관계: 1:1 -> Task, N:1 -> User

### Entity: CalendarSync
| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| id | UUID | Y | PK |
| user_id | UUID | Y | FK -> User.id |
| calendar_id | VARCHAR(255) | Y | Google Calendar ID (예: "primary") |
| sync_token | TEXT | N | Google Calendar 증분 동기화 토큰 |
| last_synced_at | TIMESTAMP | N | 마지막 동기화 시간 |
| status | ENUM | Y | 'active' / 'disconnected' / 'error' |
| created_at | TIMESTAMP | Y | 생성일시 |
| updated_at | TIMESTAMP | Y | 최종 수정일시 |

관계: N:1 -> User (한 사용자가 여러 캘린더 연결 가능하나, MVP에서는 1개)

---

## 12. Future Considerations

### P1 (v1.1 -- Month 4-5)

| 기능 | 설명 | 연기 이유 |
|------|------|----------|
| 점진적 기능 노출 | 사용 패턴 기반 프로젝트/라벨/필터 점진적 노출 | MVP에서 'basic' 고정, PMF 확인 후 추가 |
| AI 스케줄링 최적화 | 우선순위/에너지 레벨 기반 최적 배치 | MVP는 earliest available slot으로 단순화 |
| AI 긍정 메시지 생성 | OpenAI/Claude API로 맞춤 긍정 메시지 생성 | MVP는 사전 정의 메시지 풀(10-20개)로 단순화 |
| 실시간 캘린더 동기화 | Google Calendar 웹훅 기반 실시간 동기화 | MVP는 앱 접근 시 + 수동 동기화로 단순화 |
| 셧다운 리추얼 | 하루를 마무리하고 내일을 계획하는 의식 | "오늘의 3가지"로 핵심 가치 검증 후 추가 |
| AI 태스크 분해 | 큰 태스크를 마이크로 스텝으로 자동 분해 | PMF 확인 후 Pro v2에 추가 |
| 주간/월간 통계 | 완료율, 생산성 추이 시각화 | 데이터 축적 필요 |
| 긍정 피드백 리포트 | "이번 주 당신의 성취" 주간 이메일 | 감정 케어 v2 |

### P2 (v2.0 -- Month 6+)

| 기능 | 설명 | 연기 이유 |
|------|------|----------|
| Outlook 캘린더 지원 | Microsoft 365 연동 | Google Calendar PMF 후 확장 |
| 모바일 네이티브 앱 (iOS) | React Native 기반 | MVP는 반응형 웹 우선 |
| Team 플랜 / 협업 | 팀 캘린더, 태스크 위임 | 개인 PMF 확보 후 |
| 외부 PM 도구 통합 | Jira, Asana, Trello 연동 | 개인 사용자 우선 |
| 습관 추적 / 뽀모도로 | 반복 루틴 스케줄링 | TickTick 영역, 핵심 가치 희석 방지 |

---

## MVP 하드 리밋 체크

| 항목 | 제한 | 현재 | 상태 |
|------|------|------|------|
| 핵심 기능 (P0) | 3개 | 3 (AI 타임블로킹, 감정 케어, 점진적 복잡도) | OK |
| API 엔드포인트 | 5개 | 5 | OK |
| 화면 | 4개 | 4 (온보딩, 포커스 뷰, 태스크 모달, 캘린더 뷰) | OK |
| Data Model 엔티티 | 4개 | 4 (User, Task, ScheduleBlock, CalendarSync) | OK |

---

## 피드백 반영 이력

| # | 피드백 | 반영 내용 | 변경 위치 |
|---|--------|----------|----------|
| 1 | FR-003 점진적 복잡도 단순화 | "사용 패턴 기반 점진적 기능 노출" v1.1 연기, "기능 추천 메시지" 제거, feature_mode 'basic' 고정 | FR-003, US-003 AC-3, Section 12 |
| 2 | AI 알고리즘 범위 제한 | "earliest available slot" 명시, 우선순위/에너지 레벨 최적화 v1.1 연기 | FR-001, API-001 |
| 3 | 캘린더 동기화 방식 명확화 | 웹훅 제거, 앱 접근 시 자동 동기화 + 수동 버튼, US-001 AC-3 수정 | US-001 AC-3, Section 8, API-004 |
| 4 | 태스크 삭제 지원 | Task status ENUM에 'archived' 추가, API-003에서 archived 지원 | Data Model Task, API-003 |
| 5 | 긍정 메시지 방식 명확화 | 사전 정의 메시지 풀(10-20개) 랜덤 선택, AI 생성 v1.1 연기 | FR-002, Section 12 |

---

*본 PRD는 scope.md, product-brief.md, pain-points.md, competitor-analysis.md, business-model.md, business-plan.md를 기반으로 작성되었으며, feedback-v1.md의 피드백 5건을 반영하여 최종 확정되었습니다.*

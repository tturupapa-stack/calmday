# Calmday Current State

**기반 문서:** PRD-FINAL.md
**생성일:** 2026-02-16
**마지막 업데이트:** 2026-02-16

---

## 프로젝트 상태

- **현재 단계:** PRD 확정 완료, 개발 착수 전
- **PRD 버전:** FINAL (99/100점, APPROVED)
- **목표 기간:** 8주 (솔로 파운더)

---

## 개발 항목 목록

| # | FR | 항목 | 우선순위 | 상태 | 의존성 |
|---|-----|------|----------|------|--------|
| 1 | -- | 프로젝트 초기 설정 (Next.js, Supabase, TypeScript, ESLint, Prettier) | P0 | 대기 | 없음 |
| 2 | -- | Supabase DB 스키마 생성 (User, Task, ScheduleBlock, CalendarSync) | P0 | 대기 | 1 |
| 3 | -- | Supabase Auth + Google OAuth 설정 | P0 | 대기 | 1 |
| 4 | FR-001 | 태스크 CRUD API (POST /api/v1/tasks, GET /api/v1/tasks, PATCH /api/v1/tasks/{taskId}) | P0 | 대기 | 2 |
| 5 | FR-001 | Google Calendar 연동 (OAuth 토큰 관리, 이벤트 읽기/쓰기) | P0 | 대기 | 3 |
| 6 | FR-001 | 캘린더 동기화 API (POST /api/v1/calendar/sync) | P0 | 대기 | 5 |
| 7 | FR-001 | AI 스케줄링 알고리즘 (earliest available slot) | P0 | 대기 | 4, 5 |
| 8 | FR-001 | 태스크 생성 시 자동 타임블로킹 통합 | P0 | 대기 | 7 |
| 9 | FR-001 | 캘린더 충돌 감지 및 태스크 재조정 | P0 | 대기 | 6, 7 |
| 10 | FR-002 | 오늘의 포커스 뷰 API (GET /api/v1/tasks?view=focus) | P0 | 대기 | 4 |
| 11 | FR-002 | 밀린 태스크 자동 재배치 로직 | P0 | 대기 | 7, 10 |
| 12 | FR-002 | 긍정 프레이밍 메시지 시스템 (사전 정의 메시지 풀 10-20개) | P1 | 대기 | 10 |
| 13 | FR-002 | 태스크 완료 시 긍정 메시지 반환 (PATCH API 연동) | P1 | 대기 | 4, 12 |
| 14 | FR-003 | 온보딩 설정 저장 API (POST /api/v1/users/onboarding) | P0 | 대기 | 2, 3 |
| 15 | FR-003 | 온보딩 위자드 UI (3-5 질문 스텝) | P0 | 대기 | 14 |
| 16 | -- | 오늘의 포커스 뷰 UI (메인 대시보드) | P0 | 대기 | 10 |
| 17 | -- | 태스크 생성/편집 모달 UI | P0 | 대기 | 4 |
| 18 | -- | 캘린더 주간 뷰 UI | P1 | 대기 | 5, 6 |
| 19 | -- | 수동 동기화 버튼 + 앱 접근 시 자동 동기화 | P0 | 대기 | 6 |
| 20 | -- | 태스크 archived(소프트 삭제) 처리 | P1 | 대기 | 4 |
| 21 | -- | PostHog 이벤트 트래킹 설정 | P2 | 대기 | 1 |
| 22 | -- | Sentry 에러 모니터링 설정 | P2 | 대기 | 1 |
| 23 | -- | 반응형 모바일 대응 (포커스 뷰 탭 전환) | P1 | 대기 | 16, 18 |
| 24 | -- | Vercel 배포 설정 + 환경 변수 구성 | P0 | 대기 | 1 |

---

## 우선순위 기준

| 우선순위 | 설명 |
|----------|------|
| P0 | MVP 필수. 없으면 제품이 동작하지 않음 |
| P1 | MVP 권장. 사용자 경험 개선에 중요 |
| P2 | MVP 선택. 런치 후 빠르게 추가 가능 |

---

## 개발 순서 권장 (페이즈별)

### Phase 1: 기반 구축 (Week 1)
- [1] 프로젝트 초기 설정
- [2] DB 스키마 생성
- [3] Supabase Auth + Google OAuth
- [24] Vercel 배포 설정

### Phase 2: 핵심 API (Week 2-3)
- [4] 태스크 CRUD API
- [5] Google Calendar 연동
- [6] 캘린더 동기화 API
- [14] 온보딩 설정 저장 API

### Phase 3: AI 스케줄링 (Week 3-4)
- [7] AI 스케줄링 알고리즘 (earliest available slot)
- [8] 태스크 생성 시 자동 타임블로킹 통합
- [9] 캘린더 충돌 감지 및 재조정
- [10] 오늘의 포커스 뷰 API
- [11] 밀린 태스크 자동 재배치

### Phase 4: UI 개발 (Week 4-6)
- [15] 온보딩 위자드 UI
- [16] 오늘의 포커스 뷰 UI
- [17] 태스크 생성/편집 모달 UI
- [18] 캘린더 주간 뷰 UI
- [19] 수동 동기화 버튼 + 자동 동기화

### Phase 5: 보조 기능 + 마무리 (Week 6-7)
- [12] 긍정 메시지 시스템
- [13] 태스크 완료 시 긍정 메시지 반환
- [20] 태스크 소프트 삭제
- [23] 반응형 모바일 대응

### Phase 6: 모니터링 + 배포 (Week 7-8)
- [21] PostHog 이벤트 트래킹
- [22] Sentry 에러 모니터링
- 최종 테스트 + 프로덕션 배포

---

## v1.1 연기 항목

PRD-FINAL.md 피드백 반영으로 v1.1로 연기된 항목:

| 항목 | 원래 위치 | 연기 이유 |
|------|----------|----------|
| 사용 패턴 기반 점진적 기능 노출 | FR-003 | MVP 복잡도 축소 |
| 우선순위/에너지 레벨 기반 스케줄링 최적화 | FR-001 | earliest available slot으로 단순화 |
| AI 긍정 메시지 생성 (OpenAI/Claude) | FR-002 | 사전 정의 메시지 풀로 단순화 |
| Google Calendar 웹훅 실시간 동기화 | FR-001 | 앱 접근 시 + 수동 동기화로 단순화 |
| feature_mode 'advanced' 활성화 | Data Model | MVP에서 'basic' 고정 |

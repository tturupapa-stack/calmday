# Calmday - 불안 없는 AI 스케줄러

## 프로젝트 개요

AI가 태스크를 캘린더에 자동 배치하고, 밀린 일은 빨간 경고 대신 조용히 재조정하는 개인용 AI 스케줄러.
$10/월 가격대에서 "높은 자동화 + 낮은 복잡성 + 감정 케어" 교차점을 차지한다.

- **MVP 기능 3개**: AI 자동 타임블로킹, 감정 케어 시스템, 점진적 복잡도
- **타겟**: 프리랜서/1인 작업자, Todoist+Calendar 병행 사용자
- **타임라인**: 8주 (솔로 파운더)

## 기술 스택

| 구성 | 기술 |
|------|------|
| Frontend | Next.js 14+ (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js API Routes (Route Handlers) |
| Database | PostgreSQL (Supabase) |
| Auth | Supabase Auth (Google OAuth) |
| Calendar | Google Calendar API v3 |
| Hosting | Vercel |
| Monitoring | PostHog + Sentry |
| Package | pnpm |

## 현재 진행 상황

- [x] 비즈니스 디스커버리 (CBO Division)
- [x] PRD 작성 + 루브릭 검토 (99/100점)
- [x] 기술 명세 변환
- [x] 개발 Phase 1: 기반 구축
- [x] 개발 Phase 2: 핵심 API
- [x] 개발 Phase 3: AI 스케줄링
- [x] 개발 Phase 4: UI 개발
- [x] 개발 Phase 5: 보조 기능
- [x] 개발 Phase 6: 모니터링 + 빌드 검증
- [ ] **Supabase + Vercel 배포** ← 현재 단계

## 중요 파일 위치

| 파일 | 경로 | 용도 |
|------|------|------|
| 최종 PRD | `.prd-workspace/PRD-FINAL.md` | 제품 요구사항 |
| MVP 스코프 | `.prd-workspace/scope.md` | MVP 범위 정의 |
| API 계약서 | `.agent-context/contracts.md` | API 형식 정의 |
| 공유 타입 | `.agent-context/shared-types.md` | TypeScript 타입 |
| 프로젝트 규칙 | `.agent-context/conventions.md` | 코딩 컨벤션 |
| 개발 항목 | `.agent-context/current-state.md` | 24개 개발 항목 + 의존성 |
| 개발 계획 | `.project/dev-plan.md` | 개발 순서 + 단계별 계획 |
| 대시보드 | `.project/dashboard.md` | 진행률 추적 |
| 세션 로그 | `.project/session-log.md` | 세션별 기록 |

## MVP 하드 리밋

| 항목 | 제한 | 현재 |
|------|------|------|
| P0 기능 | 3개 | 3 |
| API | 5개 | 5 |
| 화면 | 4개 | 4 |
| 엔티티 | 4개 | 4 |

## 세션 규칙

1. **세션 시작 시**: 이 파일 + `.project/dashboard.md` + `.project/session-log.md` 읽기
2. **개발 시**: `.agent-context/` 폴더의 contracts.md, shared-types.md, conventions.md 참조
3. **작업 완료 시**: dashboard.md 상태 업데이트 + session-log.md 기록
4. **스코프 변경 요청 시**: PRD 업데이트 필요 여부 먼저 확인
5. **커밋 메시지**: Conventional Commits 형식 (`feat(task): add task creation API`)
6. **브랜치**: `feat/`, `fix/`, `chore/` 접두사 사용

## 핵심 제약

- MVP = P0만. P1은 v1.1로 연기.
- AI 스케줄링: earliest available slot (단순 알고리즘)
- 캘린더 동기화: 앱 접근 시 자동 + 수동 버튼 (웹훅 없음)
- 긍정 메시지: 사전 정의 풀 10-20개 (AI 생성 아님)
- feature_mode: 'basic' 고정

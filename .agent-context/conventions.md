# Calmday Project Conventions

**기반 문서:** PRD-FINAL.md Section 8 (Technical Requirements)
**생성일:** 2026-02-16

---

## 1. 기술 스택

| 구성 | 기술 | 버전 | 용도 |
|------|------|------|------|
| 프론트엔드 | Next.js (App Router) | 14.x | SSR, 라우팅, 풀스택 프레임워크 |
| 언어 | TypeScript | 5.x | 타입 안전성 |
| 스타일링 | Tailwind CSS | 3.x | 유틸리티 기반 CSS |
| 데이터베이스 | PostgreSQL (Supabase) | Supabase latest | 관계형 DB, Auth, 실시간 |
| ORM | Supabase Client | latest | DB 쿼리, Auth, Storage |
| 인증 | Supabase Auth (Google OAuth) | -- | 사용자 인증 + 캘린더 OAuth 통합 |
| 캘린더 연동 | Google Calendar API v3 | v3 | 이벤트 CRUD, 동기화 |
| 호스팅 | Vercel | -- | 자동 배포, Edge Functions |
| 모니터링 | PostHog | latest | 이벤트 트래킹, 분석 |
| 에러 추적 | Sentry | latest | 에러 모니터링, 알림 |
| 패키지 관리 | pnpm | 8.x+ | 빠른 설치, 디스크 효율 |
| 린팅 | ESLint | 8.x | 코드 품질 |
| 포매팅 | Prettier | 3.x | 코드 스타일 통일 |

---

## 2. 폴더 구조

```
calmday/
├── .agent-context/            # 에이전트 컨텍스트 파일
│   ├── contracts.md
│   ├── shared-types.md
│   ├── conventions.md
│   └── current-state.md
├── .prd-workspace/            # PRD 관련 문서
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── layout.tsx         # 루트 레이아웃
│   │   ├── page.tsx           # 메인 페이지 (포커스 뷰)
│   │   ├── onboarding/
│   │   │   └── page.tsx       # 온보딩 위자드
│   │   ├── calendar/
│   │   │   └── page.tsx       # 캘린더 주간 뷰
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── tasks/
│   │   │       │   ├── route.ts           # POST, GET /api/v1/tasks
│   │   │       │   └── [taskId]/
│   │   │       │       └── route.ts       # PATCH /api/v1/tasks/{taskId}
│   │   │       ├── calendar/
│   │   │       │   └── sync/
│   │   │       │       └── route.ts       # POST /api/v1/calendar/sync
│   │   │       └── users/
│   │   │           └── onboarding/
│   │   │               └── route.ts       # POST /api/v1/users/onboarding
│   │   └── auth/
│   │       └── callback/
│   │           └── route.ts   # Supabase Auth 콜백
│   ├── components/
│   │   ├── ui/                # 재사용 가능한 UI 컴포넌트
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── dialog.tsx     # 태스크 생성/편집 모달
│   │   │   ├── input.tsx
│   │   │   └── select.tsx
│   │   ├── task/              # 태스크 관련 컴포넌트
│   │   │   ├── task-card.tsx
│   │   │   ├── task-form.tsx
│   │   │   └── task-list.tsx
│   │   ├── calendar/          # 캘린더 관련 컴포넌트
│   │   │   ├── weekly-view.tsx
│   │   │   ├── time-block.tsx
│   │   │   └── sync-button.tsx
│   │   ├── onboarding/        # 온보딩 관련 컴포넌트
│   │   │   ├── step-indicator.tsx
│   │   │   └── question-card.tsx
│   │   └── layout/            # 레이아웃 컴포넌트
│   │       ├── header.tsx
│   │       └── sidebar.tsx
│   ├── lib/                   # 유틸리티, 설정
│   │   ├── supabase/
│   │   │   ├── client.ts      # 브라우저용 Supabase 클라이언트
│   │   │   ├── server.ts      # 서버용 Supabase 클라이언트
│   │   │   └── middleware.ts  # Supabase Auth 미들웨어
│   │   ├── google-calendar/
│   │   │   ├── client.ts      # Google Calendar API 클라이언트
│   │   │   └── sync.ts        # 동기화 로직
│   │   ├── scheduler/
│   │   │   └── earliest-slot.ts # AI 스케줄링 알고리즘 (earliest available slot)
│   │   ├── messages/
│   │   │   └── positive.ts    # 사전 정의 긍정 메시지 풀
│   │   ├── validations/
│   │   │   └── schemas.ts     # Zod 유효성 검사 스키마
│   │   └── utils.ts           # 공통 유틸리티 함수
│   ├── types/
│   │   ├── database.ts        # DB 엔티티 타입
│   │   ├── api.ts             # API Request/Response 타입
│   │   └── index.ts           # 타입 re-export
│   └── hooks/                 # 커스텀 React Hooks
│       ├── use-tasks.ts
│       ├── use-calendar.ts
│       └── use-onboarding.ts
├── public/                    # 정적 파일
├── .env.local                 # 로컬 환경 변수 (git 제외)
├── .env.example               # 환경 변수 템플릿
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
├── .gitignore
├── package.json
└── pnpm-lock.yaml
```

---

## 3. 네이밍 규칙

### 파일명

| 대상 | 규칙 | 예시 |
|------|------|------|
| 컴포넌트 파일 | kebab-case | `task-card.tsx`, `weekly-view.tsx` |
| 페이지 파일 | Next.js App Router 규칙 | `page.tsx`, `layout.tsx` |
| API 라우트 | Next.js App Router 규칙 | `route.ts` |
| 유틸리티 | kebab-case | `earliest-slot.ts`, `utils.ts` |
| 타입 파일 | kebab-case | `database.ts`, `api.ts` |
| 훅 파일 | kebab-case, `use-` 접두사 | `use-tasks.ts` |

### 변수/함수명

| 대상 | 규칙 | 예시 |
|------|------|------|
| 변수 | camelCase | `taskList`, `syncToken` |
| 함수 | camelCase | `createTask()`, `syncCalendar()` |
| React 컴포넌트 | PascalCase | `TaskCard`, `WeeklyView` |
| 상수 | UPPER_SNAKE_CASE | `MAX_FOCUS_TASKS`, `API_BASE_URL` |
| 타입/인터페이스 | PascalCase | `Task`, `CreateTaskDto` |
| Enum 값 (union) | snake_case 문자열 | `'high'`, `'medium'`, `'low'` |

### API 경로

| 규칙 | 예시 |
|------|------|
| 소문자 + 하이픈 | `/api/v1/tasks` |
| 리소스 복수형 | `/api/v1/tasks` (not `/api/v1/task`) |
| 중첩 리소스 | `/api/v1/tasks/{taskId}` |
| 동작 리소스 | `/api/v1/calendar/sync` |

---

## 4. 코딩 컨벤션

### TypeScript

```jsonc
// tsconfig.json 핵심 설정
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### ESLint

```jsonc
// .eslintrc.json
{
  "extends": [
    "next/core-web-vitals",
    "next/typescript"
  ],
  "rules": {
    "no-console": ["warn", { "allow": ["warn", "error"] }],
    "no-unused-vars": "off",
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "prefer-const": "error"
  }
}
```

### Prettier

```jsonc
// .prettierrc
{
  "semi": true,
  "trailingComma": "all",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "bracketSpacing": true,
  "arrowParens": "always"
}
```

### 일반 규칙

1. **`any` 사용 금지**: `unknown` 또는 적절한 타입 사용
2. **`as` 타입 단언 최소화**: 타입 가드 또는 제네릭 사용 권장
3. **Server Components 우선**: 클라이언트 상태가 필요한 경우에만 `'use client'` 사용
4. **API Route에서 Zod 유효성 검사**: 모든 요청 Body를 Zod 스키마로 검증
5. **에러 핸들링**: try-catch + 표준 에러 응답 형식 사용
6. **async/await 사용**: `.then()` 체인 대신 async/await 사용

---

## 5. 환경 변수

```bash
# .env.example

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Google Calendar
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/callback

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Calmday

# Monitoring
NEXT_PUBLIC_POSTHOG_KEY=your-posthog-key
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
SENTRY_DSN=your-sentry-dsn
SENTRY_AUTH_TOKEN=your-sentry-auth-token
```

**규칙:**
- `NEXT_PUBLIC_` 접두사: 클라이언트에서 접근 가능한 변수
- 접두사 없음: 서버에서만 접근 가능한 비밀 변수
- `.env.local`은 `.gitignore`에 포함
- `.env.example`은 저장소에 포함 (값은 플레이스홀더)

---

## 6. Git 브랜치 전략

### 브랜치 구조

```
main              ← 프로덕션 배포 브랜치 (Vercel 자동 배포)
├── dev           ← 개발 통합 브랜치
│   ├── feat/task-crud          ← 기능 개발
│   ├── feat/calendar-sync      ← 기능 개발
│   ├── feat/onboarding         ← 기능 개발
│   ├── fix/task-validation     ← 버그 수정
│   └── chore/eslint-config     ← 설정/도구
```

### 브랜치 네이밍

| 타입 | 형식 | 예시 |
|------|------|------|
| 기능 | `feat/{기능명}` | `feat/task-crud`, `feat/focus-view` |
| 버그 수정 | `fix/{설명}` | `fix/calendar-sync-error` |
| 설정/도구 | `chore/{설명}` | `chore/eslint-config` |
| 문서 | `docs/{설명}` | `docs/api-readme` |

### 커밋 메시지

[Conventional Commits](https://www.conventionalcommits.org/) 형식을 따른다.

```
<type>(<scope>): <subject>

feat(task): add task creation API
fix(calendar): resolve sync token expiry issue
chore(config): update ESLint rules
docs(api): add API documentation
refactor(scheduler): simplify earliest slot algorithm
```

| 타입 | 용도 |
|------|------|
| `feat` | 새 기능 |
| `fix` | 버그 수정 |
| `chore` | 빌드, 설정 변경 |
| `docs` | 문서 |
| `refactor` | 리팩터링 (기능 변경 없음) |
| `test` | 테스트 |
| `style` | 코드 스타일 (포매팅 등) |

### 워크플로우

1. `dev`에서 `feat/xxx` 브랜치 생성
2. 기능 개발 + 커밋
3. `dev`로 PR 생성 + 셀프 리뷰
4. `dev`에 머지
5. 릴리스 준비 완료 시 `dev` -> `main` PR 생성
6. `main` 머지 시 Vercel 자동 배포

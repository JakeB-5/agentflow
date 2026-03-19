# AgentFlow

AI Agent 워크플로우 오케스트레이션 플랫폼

멀티 에이전트 AI 워크플로우를 시각적으로 구축, 배포, 모니터링할 수 있는 SaaS 플랫폼입니다.

## 주요 기능

- **에이전트 관리** — AI 에이전트를 생성하고 설정 (researcher, writer, coder, analyst 등)
- **워크플로우 빌더** — 에이전트들을 체인으로 연결하여 파이프라인 구축
- **다중 LLM 프로바이더** — OpenAI, Anthropic, Google 등 다양한 모델 지원
- **자동 API 엔드포인트** — 각 워크플로우가 고유한 REST API 엔드포인트를 자동 생성
- **실행 모니터링** — 워크플로우 실행 이력, 단계별 로그, 토큰 사용량 추적
- **대시보드** — 에이전트, 워크플로우, 실행 현황을 한눈에 파악

## 기술 스택

| 영역 | 기술 |
|------|------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | SQLite (Prisma ORM) |
| Validation | Zod |
| Icons | Lucide React |

## 시작하기

### 필수 요구사항

- Node.js 18+
- npm

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 데이터베이스 초기화
npx prisma db push

# 시드 데이터 삽입 (선택)
npm run db:seed

# 개발 서버 시작
npm run dev
```

http://localhost:3000 에서 앱에 접속할 수 있습니다.

## API 사용법

### 워크플로우 실행 (slug 기반)

```bash
curl -X POST http://localhost:3000/api/run/content-pipeline \
  -H "Content-Type: application/json" \
  -d '{"input": {"topic": "AI trends in 2026"}}'
```

### 에이전트 목록 조회

```bash
curl http://localhost:3000/api/agents
```

### 워크플로우 목록 조회

```bash
curl http://localhost:3000/api/workflows
```

### 실행 이력 조회

```bash
curl http://localhost:3000/api/executions
```

## 프로젝트 구조

```
src/
├── app/
│   ├── api/              # REST API 라우트
│   │   ├── agents/       # 에이전트 CRUD
│   │   ├── workflows/    # 워크플로우 CRUD + 실행
│   │   ├── executions/   # 실행 이력 조회
│   │   ├── run/[slug]/   # 퍼블릭 워크플로우 실행 API
│   │   ├── stats/        # 대시보드 통계
│   │   └── settings/     # API 키 관리
│   ├── agents/           # 에이전트 관리 페이지
│   ├── workflows/        # 워크플로우 관리 페이지
│   ├── executions/       # 실행 이력 페이지
│   └── settings/         # 설정 페이지
├── components/
│   ├── ui/               # 재사용 UI 컴포넌트
│   └── sidebar.tsx       # 네비게이션 사이드바
├── lib/
│   ├── db.ts             # Prisma 클라이언트 싱글턴
│   ├── utils.ts          # 유틸리티 함수
│   └── execute-workflow.ts # 워크플로우 실행 엔진
└── prisma/
    ├── schema.prisma     # 데이터베이스 스키마
    └── seed.ts           # 시드 데이터
```

## 데이터 모델

- **Agent** — AI 에이전트 (이름, 타입, LLM 모델, 시스템 프롬프트 등)
- **Workflow** — 에이전트 파이프라인 (API slug, 상태, 노드 구성)
- **WorkflowNode** — 워크플로우 내 에이전트 노드 (실행 순서, 설정)
- **Execution** — 워크플로우 실행 기록 (입출력, 로그, 토큰 사용량)
- **ApiKey** — LLM 프로바이더 API 키

## 라이선스

MIT

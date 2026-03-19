# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AgentFlow is an AI Agent Orchestration Platform SaaS built with Next.js 15 App Router, TypeScript, Tailwind CSS, and Prisma + SQLite. Users create AI agents, chain them into workflows, and execute pipelines via UI or REST API.

## Common Commands

```bash
# Development
npm run dev              # Start dev server on :3000
npm run build            # Production build
npm run lint             # ESLint

# Database
npx prisma db push       # Sync schema to SQLite
npx prisma generate      # Regenerate Prisma client after schema changes
npm run db:seed          # Seed sample data (prisma/seed.ts)
npm run db:studio        # Open Prisma Studio GUI
```

## Architecture

### Data Flow
Agents → WorkflowNodes (ordered chain) → Workflow → Execution. Each workflow has a unique `apiSlug` that maps to a public REST endpoint at `/api/run/[slug]`.

### Key Patterns
- **Server Components by default** — Pages (dashboard, agents list, workflows list, executions) are server components that query Prisma directly. Only forms (agent creation, workflow creation, settings) are client components.
- **Prisma singleton** — `src/lib/db.ts` exports a single PrismaClient reused across hot reloads in dev.
- **Shared execution engine** — `src/lib/execute-workflow.ts` is the single source of truth for workflow execution logic, used by both `/api/workflows/[id]/execute` and `/api/run/[slug]`.
- **JSON-in-SQLite** — Fields like `tools`, `nodes`, `edges`, `config`, `input`, `output`, `logs` are stored as JSON strings. Always `JSON.parse`/`JSON.stringify` when reading/writing.
- **Zod validation** — All POST/PUT API routes validate request bodies with Zod schemas.

### API Route Conventions
- All routes under `src/app/api/` use Next.js Route Handlers with `NextRequest`/`NextResponse`.
- Dynamic params use the Next.js 15 async params pattern: `{ params }: { params: Promise<{ id: string }> }`.
- Consistent error handling: try/catch with `console.error` and appropriate HTTP status codes.

### UI Component System
- Custom UI components in `src/components/ui/` (button, badge, card, input, select, textarea, dialog).
- All use `cn()` utility from `src/lib/utils.ts` for Tailwind class merging.
- No external UI library — all components are self-contained.

## Important Notes
- Currently uses simulated LLM execution (no real API calls). The execution engine in `execute-workflow.ts` is the integration point for real LLM providers.
- API keys are stored in plaintext in SQLite — not suitable for production without encryption.
- No authentication middleware — all endpoints are open.

# TaskFlow Monorepo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unificar `taskFlow` e `taskflow-backend` num monorepo pnpm + Turborepo com `@taskflow/contracts` (tipos + constantes).

**Architecture:** Raiz `taskflow/` vira repositório git; os dois repos entram por `git subtree add` em `apps/web` e `apps/api`. `packages/contracts` é compilado em ESM+CJS por tsdown e consumido pelos dois apps; Turbo ordena `^build`.

**Tech Stack:** pnpm 10.27, Turborepo 2, tsdown, React 19/Vite 8, NestJS 11/Drizzle 0.45, Node 22.

**Spec:** `docs/superpowers/specs/2026-12-17-monorepo-turborepo-design.md`

## Global Constraints

- Nome do pacote: `@taskflow/contracts`; apps: `web` (`apps/web`), `api` (`apps/api`).
- `"packageManager": "pnpm@10.27.0"`; um único `pnpm-lock.yaml` na raiz.
- `PROJECT_STATUSES = ['planning','in_progress','at_risk','on_hold','completed']`, `PRIORITIES = ['critical','high','medium','low']` — nesta ordem (a ordem do enum no Postgres).
- Campos dos contratos em snake_case, idênticos ao JSON atual da API.
- Nenhuma mudança de comportamento; `drizzle-kit generate` não gera migration nova.
- `.env` nunca versionado; pastas antigas `taskFlow/` e `taskflow-backend/` não são alteradas.
- Nada de push nem repositório no GitHub.

## Review Focus

- `apps/api` importando `react` (ou `apps/web` importando `@nestjs/core`) → deve falhar na resolução. Verificado na Task 2.
- API (CJS) carregando o pacote via `require` e Vite via `import` → ambos funcionam. Verificado na Task 3.
- Status inválido no PATCH `/projects` → continua 400. Teste na Task 4.
- `pnpm dev` com `dist/` do contracts ausente → `^build` garante o build antes. Verificado na Task 6.
- Clone limpo sem `0000_init.sql` → arquivo versionado. Verificado na Task 2.

---

### Task 1: Raiz git com histórico dos dois repositórios

**Files:** Create `.gitignore` (mínimo: `node_modules`, `taskFlow/`, `taskflow-backend/` via `.git/info/exclude`), `apps/web/**`, `apps/api/**` (via subtree)

- [ ] **Step 1:** `git init -b main` em `taskflow/`; `.git/info/exclude` com `taskFlow/` e `taskflow-backend/`; commit inicial com `docs/`.
- [ ] **Step 2:** `git subtree add --prefix=apps/web ./taskFlow feat/project-status-due-date` e `git subtree add --prefix=apps/api ./taskflow-backend feat/project-status-due-date`.
- [ ] **Step 3:** Verificar: `git log --oneline | wc -l` ≈ soma dos commits dos dois repos + 3; `git log --oneline -- apps/api | head` mostra commits da API.

### Task 2: Workspace pnpm + Turbo (sem contracts ainda)

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.gitignore`, `docker-compose.yml` (movido), `apps/web/.env.example`, `apps/api/.env.example`
- Modify: `apps/api/.gitignore` (remover regras de lockfile, `*.sql`, docker-compose), `apps/api/package.json` (name `api`), `apps/web/package.json` (name `web`)
- Delete: `apps/*/package-lock.json`, `apps/*/pnpm-lock.yaml`
- Add: `apps/api/drizzle/0000_init.sql` (copiado do repo antigo)

- [ ] **Step 1:** Root scripts: `dev`/`build`/`lint`/`test` = `turbo run <task>`. `pnpm-workspace.yaml`: `packages: [apps/*, packages/*]` + `onlyBuiltDependencies` (bcrypt, esbuild, @nestjs/core, e o que o install pedir).
- [ ] **Step 2:** `turbo.json`: `build {dependsOn:[^build], outputs:[dist/**]}`, `dev {dependsOn:[^build], cache:false, persistent:true}`, `lint {dependsOn:[^build]}`, `test {dependsOn:[^build]}`.
- [ ] **Step 3:** Copiar `.env` dos repos antigos para os apps (não versionado); `.env.example` com as mesmas chaves, valores vazios; `.mcp.json` na raiz (ignorado).
- [ ] **Step 4:** `pnpm install` → sem erros.
- [ ] **Step 5:** Isolamento: `node -e "require.resolve('react')"` em `apps/api` → `MODULE_NOT_FOUND`; `require.resolve('@nestjs/core')` em `apps/web` → `MODULE_NOT_FOUND`.
- [ ] **Step 6:** `pnpm build` e `pnpm test` passam (baseline antes dos contratos). `pnpm lint` roda — registrar se o estado antes da migração já tinha erros.
- [ ] **Step 7:** `git ls-files apps/api/drizzle` inclui `0000_init.sql`. Commit.

### Task 3: `@taskflow/contracts`

**Files:** Create `packages/contracts/{package.json,tsconfig.json,tsdown.config.ts}`, `src/index.ts`, `src/project.ts`, `src/priority.ts`, `src/user.ts`

**Interfaces — Produces:**
- `PROJECT_STATUSES: readonly ['planning','in_progress','at_risk','on_hold','completed']`, `type ProjectStatus = (typeof PROJECT_STATUSES)[number]`
- `PRIORITIES: readonly ['critical','high','medium','low']`, `type Priority`
- `interface Project { id; name; description; color_hex; status: ProjectStatus; due_at; owner_id; created_at; updated_at }` (strings), `interface ProjectWithTaskCounts extends Project { tasks_total: number; tasks_done: number }`
- `interface UpdateProjectInput { projectId: string; name?; description?; color_hex?; status?: ProjectStatus; due_at? }`
- `interface User { id; first_name; last_name; initials; color_hex; position; created_at; updated_at }`

- [ ] **Step 1:** Tipos/constantes acima (copiados de `apps/web/src/types/*` e do `UpdateProjectDto`).
- [ ] **Step 2:** `package.json` com `exports["."] = { import: {types, default: dist/index.mjs}, require: {types, default: dist/index.cjs} }`, scripts `build: tsdown`, `dev: tsdown --watch`.
- [ ] **Step 3:** `pnpm --filter @taskflow/contracts build` → `dist/` com `.mjs`, `.cjs`, `.d.mts`, `.d.cts`.
- [ ] **Step 4:** `node -e "console.log(require('@taskflow/contracts').PROJECT_STATUSES)"` (de `apps/api` após adicionar a dep) e `node --input-type=module -e "import {PRIORITIES} from '@taskflow/contracts'; console.log(PRIORITIES)"` → imprimem as listas. Commit.

### Task 4: API consome contracts

**Files:** Modify `apps/api/package.json` (`"@taskflow/contracts": "workspace:*"`), `src/db/schema/projects.ts`, `src/db/schema/card.ts`, `src/modules/projects/dto/update-project.dto.ts`. Test: `src/modules/projects/dto/update-project.dto.spec.ts`

- [ ] **Step 1:** Teste `UpdateProjectDto`: com `class-transformer`/`class-validator`, `{projectId:'x', status:'done'}` → 1 erro em `status`; `{projectId:'x', status:'at_risk'}` → 0 erros. Roda e passa contra o código atual (rede de segurança).
- [ ] **Step 2:** `pgEnum('project_status', PROJECT_STATUSES)`, `pgEnum('priority', PRIORITIES)`; DTO usa `@IsIn(PROJECT_STATUSES)` e `ProjectStatus` do pacote.
- [ ] **Step 3:** `pnpm --filter api test` passa; `pnpm --filter api build` passa.
- [ ] **Step 4:** `pnpm --filter api exec drizzle-kit generate` → "No schema changes". Commit.

### Task 5: Web consome contracts

**Files:** Modify `apps/web/package.json` (dep `workspace:*`), `src/types/priority.ts` (manter só `PriorityProps`, reexportar nada), imports em `projectService.ts`, `ProjectDueDate.tsx`, `ProjectStatusBadge.tsx`, `projectStatus.ts`, `CardProps.ts`, `CreateCardModal.tsx`, `Card.tsx`, `SideBarCardModal.tsx`, e quem importar `types/Project`/`types/User`. Delete `src/types/Project.ts`, `src/types/User.ts`.

- [ ] **Step 1:** Trocar imports para `@taskflow/contracts`; `UpdateProjectPayload` → `UpdateProjectInput`.
- [ ] **Step 2:** `pnpm --filter web build` (tsc + vite) passa. Commit.

### Task 6: Dev integrado + docs

**Files:** Modify `apps/web/AGENTS.md` (npm → pnpm, nota sobre contracts). Create `README.md` raiz (estrutura + comandos).

- [ ] **Step 1:** `rm -rf packages/contracts/dist && pnpm build` → contracts é compilado antes dos apps.
- [ ] **Step 2:** Docker (postgres/redis) de pé; `pnpm dev` sobe contracts watch + api + web.
- [ ] **Step 3:** Navegador: login e `/projects` carregam sem erros de console/rede.
- [ ] **Step 4:** README + AGENTS.md. Commit.

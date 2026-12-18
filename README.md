# TaskFlow

Monorepo com o front (React + Vite), a API (NestJS + Drizzle) e os contratos compartilhados.

```
apps/
  web/                  front-end (React 19, Vite, Tailwind)
  api/                  API (NestJS 11, Drizzle, Postgres, Redis)
packages/
  contracts/            @taskflow/contracts: tipos e constantes usados pelos dois apps
```

Ferramentas: **pnpm workspaces** (um lockfile, dependências isoladas por app) e **Turborepo**
(orquestra e faz cache das tarefas).

## Primeiros passos

Requisitos: Node 22+, pnpm 10 (`corepack enable`), Docker.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env      # preencha JWT_SECRET e JWT_REFRESH_SECRET
cp apps/web/.env.example apps/web/.env
pnpm db:up                                  # Postgres + Redis (docker compose)
pnpm db:migrate
pnpm dev                                    # contracts (watch) + api :3000 + web :5173
```

## Comandos

| Comando | O que faz |
|---|---|
| `pnpm dev` | Sobe tudo em modo desenvolvimento |
| `pnpm build` / `pnpm lint` / `pnpm test` | Roda a tarefa em todos os pacotes (contracts é compilado antes) |
| `pnpm --filter api <script>` | Roda um script só da API (ex.: `pnpm --filter api db:generate`) |
| `pnpm --filter web <script>` | Roda um script só do front |
| `pnpm --filter api add <pkg>` | Adiciona dependência **só** na API |

## Regras do monorepo

- Cada app declara as próprias dependências; o pnpm impede um app de importar o que não declarou
  (a API não enxerga `react`, o front não enxerga `@nestjs/*`).
- Tipo ou constante que trafega entre front e API vai para `packages/contracts`, nunca é
  redeclarado em um app.
- `PROJECT_STATUSES` e `PRIORITIES` alimentam os enums do Postgres: mudar a lista exige
  `pnpm --filter api db:generate` e uma migration.

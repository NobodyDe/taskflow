# TaskFlow — Monorepo com Turborepo (design)

Data: 2026-12-17

## Intenção

Unificar `taskFlow` (React/Vite) e `taskflow-backend` (NestJS/Drizzle) em um único repositório,
para que uma mudança que atravessa front e API seja **um commit / um PR**, e para que os
contratos (tipos e enums) tenham **uma única fonte de verdade** — hoje o status do projeto vive
em 3 lugares (`pgEnum`, `@IsIn` do DTO, `type ProjectStatus` do front).

## Objetivos

- Repositório único com `apps/web`, `apps/api`, `packages/contracts`.
- pnpm workspaces + Turborepo: um lockfile, store compartilhado, mas cada app só enxerga as
  dependências que declara (isolamento estrito do pnpm).
- `@taskflow/contracts` com **tipos + constantes** consumido pelos dois apps.
- Preservar o histórico git dos dois repositórios.
- Comandos únicos na raiz: `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm test`.

## Não-objetivos (ficam para depois)

- Trocar class-validator por zod (opção C, avaliada e adiada).
- Contratos de cards/colunas: o front (`CardProps`: `assignee`, `columnId`) já diverge da API
  (`assigned_to`, `column_id`); alinhar isso muda comportamento do front — tarefa própria.
- CI, Dockerfile de deploy, remote cache do Turbo.
- Unificar Prettier (front sem `;`, API com `;`) — reformataria o código inteiro.
- Criar o repositório no GitHub / push (só com o OK explícito do usuário).

## Anti-objetivos

- A API passar a depender de libs do front (ou vice-versa).
- Perder histórico git ou a migration `0000_init.sql`.
- Mudar comportamento: depois da migração, front e API funcionam exatamente como antes.

## Abordagens consideradas para `contracts`

| Opção | Troca | Decisão |
|---|---|---|
| A. Só tipos, sem build | Simples, mas listas de enums continuam triplicadas | Descartada |
| **B. Tipos + constantes, build dual ESM/CJS** | Uma lista usada por Drizzle, class-validator e front; exige build | **Escolhida pelo usuário** |
| C. Schemas zod | Maior ganho, mas muda como a API valida | Adiada |

O build dual é necessário porque a API é CommonJS (`module: nodenext` sem `"type": "module"`)
e o Vite consome ESM.

## Estrutura

```
taskflow/                      ← raiz do monorepo (pasta atual)
├─ apps/
│  ├─ web/                     ← taskFlow (histórico preservado)
│  └─ api/                     ← taskflow-backend (histórico preservado)
├─ packages/
│  └─ contracts/               ← @taskflow/contracts
├─ docs/superpowers/specs/
├─ docker-compose.yml          ← movido da API, agora versionado
├─ turbo.json
├─ pnpm-workspace.yaml
├─ package.json                ← só tooling (turbo); "packageManager": "pnpm@10.27.0"
├─ pnpm-lock.yaml              ← único lockfile
└─ .gitignore
```

As pastas antigas `taskFlow/` e `taskflow-backend/` ficam intactas ao lado (excluídas via
`.git/info/exclude`) como rollback, até o usuário apagá-las.

## `@taskflow/contracts` — conteúdo inicial

Só o que hoje é de fato compartilhado:

- `PROJECT_STATUSES = ['planning','in_progress','at_risk','on_hold','completed'] as const`
  + `type ProjectStatus`
- `PRIORITIES = ['critical','high','medium','low'] as const` + `type Priority`
- `interface Project`, `interface ProjectWithTaskCounts`, `interface UpdateProjectInput`
- `interface User`

Campos em snake_case, como a API responde hoje. Build com tsdown (ESM `.mjs` + CJS `.cjs` +
`.d.ts`), `exports` com condições `import`/`require`/`types`.

Consumo:
- API: `pgEnum('project_status', PROJECT_STATUSES)`, `pgEnum('priority', PRIORITIES)`,
  `@IsIn(PROJECT_STATUSES)`. `drizzle-kit generate` **não pode gerar migration nova**
  (prova de que nada mudou no banco).
- Web: remove `types/Project.ts`, `type Priority`, `UpdateProjectPayload` e importa do pacote.
  `PROJECT_STATUS` (labels/cores) continua no front — é apresentação.

## Turborepo

- `build`: `dependsOn: ["^build"]`, outputs `dist/**`.
- `dev`: persistente, sem cache, `dependsOn: ["^build"]`; `contracts` roda em watch.
- `lint`, `test`: `dependsOn: ["^build"]`.
- Scripts de banco via filtro: `pnpm --filter api db:migrate`.

## Correções feitas durante a migração

- Versionar `apps/api/drizzle/0000_init.sql` (hoje ignorado por `*.sql`).
- `.gitignore` raiz: deixar de ignorar lockfile, `*.sql` e `docker-compose.yml`.
- Remover `package-lock.json` e os `pnpm-lock.yaml` por app.
- `.env` copiados localmente para cada app (não versionados) + `.env.example` com só as chaves.
- `.mcp.json` vai para a raiz (continua ignorado). `AGENTS.md` do front: comandos `npm` → `pnpm`.
- pnpm 10 bloqueia scripts de instalação: liberar `bcrypt` e afins em `onlyBuiltDependencies`.

## Critérios de pronto

1. `pnpm install` na raiz sem erros; `apps/api` não consegue importar `react` (e vice-versa).
2. `pnpm build`, `pnpm lint`, `pnpm test` passam (mesmos resultados de antes da migração).
3. `drizzle-kit generate` não gera migration nova.
4. `pnpm dev` sobe web + api; login e tela de projetos funcionam no navegador.
5. `git log` mostra o histórico dos dois repositórios.

## Riscos

- Lockfile novo pode resolver versões minor diferentes dentro dos ranges — mitigado pelos
  critérios 2 e 4.
- Branches abertos nos repos antigos não migram automaticamente; importa-se o
  `feat/project-status-due-date` (contém o `main` + a feature atual de cada repo).

## Decisões do builder (chamadas minhas)

- Histórico via `git subtree add` a partir dos repositórios locais (sem `--squash`).
- tsdown em vez de tsup (tsup não é mais mantido).
- Cada app mantém sua versão de TypeScript (web 6, api 5.7) e suas configs de ESLint/Prettier.

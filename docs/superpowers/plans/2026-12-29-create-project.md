# Criação de projeto — plano de implementação

> **Para quem executa:** use superpowers:executing-plans, tarefa por tarefa. Os passos usam `- [ ]`.

**Objetivo:** criar projetos pelo modal, com novos status, líder, membros, prazo, tags do usuário e corpo que
vira o primeiro comentário.

**Arquitetura:** `POST /projects` grava projeto, membros, tags e comentário em uma transação. As tags de projeto
têm catálogo por usuário (`user_tags`) e vínculo próprio (`project_tags`). No web, um único modal, aberto por um
store, reaproveita o seletor, o calendário e o editor das tarefas.

**Stack:** NestJS 11, Drizzle, PostgreSQL 17, Redis, React 19, React Query, Tiptap, Tailwind 4.

**Spec:** `docs/superpowers/specs/2026-12-29-create-project-design.md`

## Restrições globais

- Status, na ordem: `backlog`, `planned`, `in_progress`, `completed`, `canceled`. Padrão `backlog`.
- Conversão: `planning→planned`, `at_risk→in_progress`, `on_hold→backlog`.
- `name` 1 a 120, `description` até 2000, nome da tag até 80, cores `#RRGGBB`.
- Chave de cache: `projects:v2:user:{id}`.
- Textos em português, nomes de status em inglês. Web sem ponto e vírgula, API com.
- Migrations e testes com banco rodam em um banco descartável, nunca no `taskflow`.
- Sem commits: o usuário não pediu.

## Foco da revisão

1. `null` em `status`, `due_at`, `member_ids` ou `tag_ids`: responde 400, não 500 (Tarefa 3).
2. Prazo parcial, como `2027-01`: responde 400, não erro do Postgres (Tarefa 3).
3. Corpo só com divisor, sem texto: cria o projeto sem comentário (Tarefa 3).
4. Dono ou líder repetido em `member_ids`: entra uma vez só (Tarefa 3).
5. Tecla de atalho digitada no resumo: escreve a letra, não abre menu (Tarefa 6, no navegador).

---

### Tarefa 1: status, líder e tabelas de tags

**Arquivos:** `packages/contracts/src/{project,tag}.ts`, `packages/contracts/test/exports.test.mjs`,
`apps/api/src/db/schema/{projects,user_tags,index}.ts`, `apps/api/drizzle/0007_*.sql`,
`apps/api/src/modules/projects/dto/update-project.dto.spec.ts`

**Produz:**
- `UserTag { id; name; color_hex }`, e `Tag extends UserTag { project_id }`
- `Project.lead_id: string | null`, `ProjectWithTaskCounts.tags: UserTag[]`
- `CreateProjectInput { name; color_hex; description?; status?; due_at?; lead_id?; member_ids?; tag_ids?; body_json? }`
- Tabelas Drizzle `userTags` e `projectTags`

- [x] Trocar as listas esperadas em `exports.test.mjs` e `update-project.dto.spec.ts`, e ver falhar.
- [x] Alterar contratos e schema, e ver passar.
- [x] `pnpm --filter api db:generate`, e editar o SQL: converter os valores enquanto a coluna é `text`, e copiar
  `owner_id` para `lead_id`.
- [x] No banco descartável: migrar até a 0006, inserir um projeto por status, aplicar a 0007 e conferir a conversão
  dos cinco e o `lead_id`.

### Tarefa 2: usuários e tags do usuário

**Arquivos:** `apps/api/src/modules/users/users.{controller,service,repository}.ts`,
`apps/api/src/modules/user-tags/user-tags.{module,controller,service,repository}.ts`,
`apps/api/test/projects.e2e-spec.ts`

**Produz:** `UsersService.findAll(): Promise<ProjectMember[]>`, `UsersService.allExist(ids): Promise<boolean>`,
`UserTagsService.ownsAll(userId, ids): Promise<boolean>`, rotas `GET /users`, `GET|POST /users/me/tags`

- [x] e2e: 401 sem token nas três rotas, `GET /users` com exatamente os seis campos públicos, tags isoladas por
  usuário, 409 em nome repetido (inclusive simultâneo) e 400 em nome vazio ou cor inválida. Ver falhar.
- [x] Implementar e ver passar.

### Tarefa 3: `POST /projects`

**Arquivos:** `apps/api/src/modules/projects/{projects.controller,projects.service,projects.repository,projects.module}.ts`,
`dto/create-project.dto.ts`, `projects.service.spec.ts`, `dto/create-project.dto.spec.ts`

**Consome:** `allExist`, `ownsAll`. **Produz:** `ProjectsService.create(ownerId, dto): Promise<ProjectWithTaskCounts>`

- [x] Unitários do DTO: entradas válidas mínima e completa, e cada inválida dos focos 1 e 2.
- [x] Unitários do service: união de membros (foco 4), corpo sem texto (foco 3), 400 para usuário ou tag
  inválidos sem gravar, e cache de todos os membros apagado.
- [x] e2e: criação completa refletida em `GET /projects`, `/members`, `/comments`, 401 sem token e rollback quando
  a transação falha. Ver tudo falhar.
- [x] Implementar e ver passar. `findAllByUser` passa a trazer `tags`.

### Tarefa 4: status e campos novos nas telas que já existem

**Arquivos:** `apps/web/src/features/projects/{constants/projectStatus.ts,components/shared/ProjectStatusIcon.tsx,components/shared/ProjectStatusBadge.tsx,components/header/ProjectStatusFilter.tsx,components/views/ProjectCard.tsx,utils/isProjectClosed.ts,utils/getProjectDueState.ts}`,
`apps/web/src/features/project-workspace/{components/header/ProjectStatusDropdown.tsx,views/overview/components/OverviewDetailsCard.tsx,views/overview/components/OverviewProgressCard.tsx}`,
`apps/web/test/projectClosed.test.mjs`

- [x] Teste: `isProjectClosed` é verdadeiro só para `completed` e `canceled`. Ver falhar, implementar, ver passar.
- [x] Hexágonos no card, filtro e cabeçalho. Card com até três tags e "+N". Overview com líder por `lead_id`,
  "Sem líder" e linha de tags.

### Tarefa 5: rascunho e seletores compartilhados

**Arquivos:** `apps/web/src/features/projects/components/create/projectDraft.ts`, `apps/web/test/projectDraft.test.mjs`,
`apps/web/src/features/tags/{api.ts,components/TagPicker.tsx}`, `apps/web/src/features/users/api.ts`,
`apps/web/src/features/tasks/components/{TaskTagPicker.tsx,TaskTags.tsx,create/TaskPicker.tsx,create/TaskDueDatePicker.tsx}`

**Produz:**
- `newProjectDraft(now?: Date): ProjectDraft`
- `fixedMemberIds(draft, userId): string[]`, `selectedMemberIds(draft, userId): string[]`,
  `toggleMember(draft, userId, id): string[]`
- `createProjectInput(draft): CreateProjectInput`
- `useUsers()`, `useUserTags(enabled)`, `useCreateUserTag()`
- `TaskPicker`: opções com `detail?`. `TaskDueDatePicker`: `clearable?`

- [x] Testes do rascunho: valores iniciais (Backlog, laranja, 30 dias), nome e resumo sem espaços nas pontas, prazo
  ao meio-dia local, dono e líder fixos. Ver falhar, implementar, ver passar.
- [x] Extrair `TagPicker` de `TaskTagPicker`, sem mudar o comportamento das tarefas.

### Tarefa 6: modal

**Arquivos:** `apps/web/src/features/projects/components/create/{CreateProjectModal,ProjectProperties}.tsx`,
`apps/web/src/features/projects/{api.ts,store/useCreateProjectModal.ts,ProjectsPage.tsx,components/header/ProjectsHeader.tsx}`,
`apps/web/src/{App.tsx,components/sidebar/Sidebar.tsx}`

- [x] `useCreateProject()`, store, modal e os três botões.
- [x] No navegador: fluxo completo, erro da API mantendo o texto, foco 5, teclado e 390 px de largura.

### Tarefa 7: documentação e verificação final

- [x] README (rotas, status, tags) e `apps/api/docs/cache-projects.md` (chave e pendências).
- [x] Testes, lint e build de todos os pacotes, mais `test:db` e `test:e2e` no banco descartável.
- [x] Apagar o banco descartável.

# Ícone e imagem do projeto — plano de implementação

> **Para quem executa:** use superpowers:executing-plans, tarefa por tarefa. Os passos usam `- [ ]`.

**Objetivo:** escolher ícone com cor ou imagem para o projeto, na criação e no cabeçalho.

**Arquitetura:** a API guarda só o nome do ícone. O front tem o catálogo (nomes e termos) e os desenhos gerados, e um
seletor único usado nos dois lugares.

**Stack:** NestJS 11, Drizzle, PostgreSQL 17, React 19, React Query, Radix (Popover e Tabs), Tailwind 4, Phosphor.

**Spec:** `docs/superpowers/specs/2026-12-30-project-icon-design.md`

## Restrições globais

- `icon`: `/^[a-z0-9]+(-[a-z0-9]+)*$/`, até 40 caracteres, nulo permitido. Cor: `/^#[0-9a-f]{6}$/i`.
- Cache: `projects:v4:user:{id}`.
- Textos em português. Web sem ponto e vírgula, API com.
- Migrations e testes com banco rodam em um banco descartável, nunca no `taskflow`. Testes automáticos nunca acessam o R2.
- Sem commits: o usuário não pediu.

## Foco da revisão

1. `icon` igual a `constructor`: aparece o cubo, sem erro (Tarefa 2).
2. Falha ao salvar o ícone: a imagem atual continua (Tarefa 4).
3. Arrastar no seletor de cor livre: grava uma vez, não a cada movimento (Tarefa 3).
4. Envio da imagem falha na criação: repetir não cria outro projeto (Tarefa 5).
5. Busca com acento, maiúsculas e duas palavras (Tarefa 2).

---

### Tarefa 1: contratos, banco e API

**Arquivos:** `packages/contracts/src/project.ts`, `apps/api/src/db/schema/projects.ts`, `apps/api/drizzle/0009_*`,
`apps/api/src/modules/projects/` (DTOs, repository, service), testes, `apps/api/docs/cache-projects.md`.

**Produz:** `Project.icon: string | null`, `CreateProjectInput.icon?: string | null`, `UpdateProjectInput.icon?: string | null`.

- [x] Testes que falham: os DTOs aceitam `rocket`, `dice-five` e `null`, e recusam `Rocket`, `../x`, `-a`, vazio e 41
      caracteres; o PATCH recusa cor `red` e `null`.
- [x] Teste e2e que falha: criar com `icon` e trocar pelo PATCH aparece na lista dos membros.
- [x] Implementar, gerar a migration `0009_project_icon` e trocar o cache para `v4`.
- [x] Rodar unit, e2e e as migrations em banco descartável.

### Tarefa 2: catálogo e desenhos

**Arquivos:** `apps/web/scripts/build-project-icons.mjs`, `features/projects/constants/projectIcons.ts`,
`features/projects/constants/projectIconPaths.ts` (gerado), `features/projects/utils/projectIcons.ts`,
`features/projects/components/shared/ProjectIcon.tsx`, `test/projectIcons.test.mjs`.

**Produz:** `PROJECT_ICONS: { name, label, terms }[]`, `searchProjectIcons(query)`, `projectIconPath(name: string | null)`,
`<ProjectIcon name className />`.

- [x] Testes que falham: catálogo sem repetição e com um desenho para cada nome; nomes no formato da API; busca por
      `foguete`, `CAFÉ`, `cafe` e duas palavras; nulo, desconhecido e `constructor` devolvem o cubo.
- [x] Implementar e gerar os desenhos.

### Tarefa 3: seletor

**Arquivos:** `features/projects/components/icon-picker/` (`ProjectIconPicker`, `IconsTab`, `ColorSwatches`, `IconGrid`,
`UploadTab`), `features/projects/utils/moveInGrid.ts`, `test/moveInGrid.test.mjs`.

**Produz:** `<ProjectIconPicker color icon imageUrl isPending error onColorChange onIconChange onImageChange />`.

- [x] Teste que falha: setas, Home e End na grade, sem sair das pontas.
- [x] Implementar o seletor.

### Tarefa 4: exibição e edição

**Arquivos:** `ProjectColorBadge.tsx` (prop `icon` obrigatória) e quem o usa, `ProjectsDropdown.tsx`,
`project-workspace/components/header/ProjectIconEditor.tsx`, `features/projects/api.ts`
(`useSaveProjectImage()` recebe `{ projectId, file }`).

- [x] Implementar. Ao escolher um ícone: salvar, e só então remover a imagem.

### Tarefa 5: criação

**Arquivos:** `create/projectDraft.ts`, `create/CreateProjectModal.tsx`, remover `create/ProjectColorField.tsx`, `test/projectDraft.test.mjs`.

- [x] Teste que falha: o rascunho começa sem ícone nem imagem, e o POST leva `icon` e nunca `image`.
- [x] Implementar, com nova tentativa que envia só a imagem.

### Tarefa 6: verificação

- [x] Lint, tsc, testes e build de tudo. README.
- [x] Navegador: escolher ícone, cor pronta e livre, busca, teclado, imagem, falha de envio na criação, 390 px, calendário e barra lateral.
- [x] Releitura do diff completo e correção do que for relevante.

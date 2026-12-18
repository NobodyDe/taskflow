# apps/web — requisições e componentes dentro de cada feature (design + plano)

Data: 2026-12-17 · Escopo B aprovado pelo usuário.

## Intenção

Cada domínio (`features/<x>`) contém suas telas, componentes, estado e acesso à API, no padrão
bulletproof-react: `features/<x>/api/<operacao>.ts` exporta a função que chama a API e o hook
do React Query. `components/` fica só com o que é compartilhado.

## Abordagens

| Opção | Troca | Decisão |
|---|---|---|
| A. Só a camada de dados | Diff menor, mas board/auth ficam com API longe dos componentes | Descartada |
| **B. Dados + componentes dos domínios** | Diff maior (movimentação), estrutura coerente | **Escolhida** |

## Não-objetivos

- Mudar comportamento ou visual de qualquer tela.
- Ligar o `dispatch` do quadro à API (continua mock local).
- Regras de lint de fronteira entre features (eslint-plugin-import) — fica como próximo passo.

> **Atualização (decisão do usuário):** um único `features/<x>/api.ts` por domínio (keys +
> fetchers + hooks), em vez de uma pasta `api/` com um arquivo por operação. Separar só quando o
> arquivo passar de ~200 linhas ou 6–7 operações. Hooks recebem o fetcher por referência.

## Estrutura final

```
lib/api-client.ts                 request() + ApiError (era api/request.ts)
features/projects/api/            keys.ts, get-projects.ts, update-project.ts
features/board/
  ProjectBoardPage.tsx            (era features/projects/ProjectBoardPage.tsx)
  api/                            keys.ts, get-columns.ts, get-cards.ts
  components/                     Board, Column, ColumnContent, Card, Header, StatusBar,
                                  SideBarCardModal, Comments, Activity, AttachmentsModal,
                                  CheckListModal
  components/modals/              CardDetailModal, CreateCardModal, CreateColumnModal,
                                  DeleteConfirmModal
  store/                          useBoardStore.ts, initialValue.ts
  types/                          BoardColumn, CardProps, initialColumnProps, priority
features/auth/
  LoginPage.tsx, RegisterPage.tsx
  api/                            session.ts, check-email.ts, login.ts, create-account.ts,
                                  refresh-token.ts
  components/                     AuthProvider, LoadingScreen, AuthLayout, DotGrid, SocialLogin
components/                       só compartilhados: ui (shadcn + typograph + LoadingSpinner +
                                  ApiErrorState), common, icons, skeleton, sidebar
```

Removidos: `api/`, `hooks/queries`, `hooks/mutation`, `types/`, `stores/useBoardStore.ts`.
Continuam globais: `stores/useAuthStore.ts` (sessão), `stores/useSidebarStore.ts`,
`hooks/use-mobile.ts` (shadcn).

## Regras

- Query keys centralizadas por domínio (`projectKeys`, `boardKeys`); nenhuma key literal fora de `keys.ts`.
- Funções de API simples (`getProjects()`), sem classes com métodos estáticos.
- Board recebe `projectId` da rota (`useParams`) e o passa às queries; `selectedProject` sai do store.
- `components/kanban/UserAvatar.tsx` (sem uso) vai para `components/common/`.
- Exceção conhecida: a sidebar (compartilhada) importa `useProjects` de `features/projects`.

## Plano

1. **Commit 1 — camada de dados:** criar `lib/api-client.ts` e os `api/` das três features;
   apontar consumidores; `projectId` explícito no board; apagar `api/` e `hooks/{queries,mutation}`.
   Gate: `tsc` 0 erros, `pnpm --filter web build` e `lint` sem erros novos.
2. **Commit 2 — componentes:** `git mv` para a estrutura acima, imports reescritos.
   Mesmo gate.
3. **Validação:** login, `/projects` (lista + edição de status) e quadro no navegador,
   console sem erros, chamadas à API 2xx.

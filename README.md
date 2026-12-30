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
cp apps/api/.env.example apps/api/.env      # preencha os JWT_* e o storage (veja Arquivos)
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
| `pnpm db:seed` | Cria dados de demonstração. Se algum dos dois usuários de exemplo já existir, preserva a base sem inserir novos registros |
| `pnpm --filter api test:db` | Testa o schema de tarefas em um PostgreSQL migrado e desfaz os dados do teste com rollback |
| `pnpm --filter api test:e2e --runInBand` | Testa a API de tarefas com PostgreSQL migrado e Redis. Cria dados temporários com IDs próprios e os remove ao final |
| `pnpm --filter web test` | Testa as colunas, a ordenação e os filtros do Board com o executor nativo do Node.js |
| `pnpm --filter web <script>` | Roda um script só do front |
| `pnpm --filter api add <pkg>` | Adiciona dependência **só** na API |

## Regras do monorepo

- Cada app declara as próprias dependências; o pnpm impede um app de importar o que não declarou
  (a API não enxerga `react`, o front não enxerga `@nestjs/*`).
- Tipo ou constante que trafega entre front e API vai para `packages/contracts`, nunca é
  redeclarado em um app.
- `PROJECT_STATUSES`, `TASK_STATUSES` e `PRIORITIES` alimentam os enums do Postgres: mudar a lista exige
  `pnpm --filter api db:generate` e uma migration.

## Projetos

Os status são `backlog` (padrão), `planned`, `in_progress`, `completed` e `canceled`. A migration
`0007_create_project` converte os antigos: `planning` vira `planned`, `at_risk` vira `in_progress` e
`on_hold` vira `backlog`. Ela também define o dono como líder dos projetos que já existiam.

| Método | Rota | Resultado |
|---|---|---|
| GET | `/projects` | Projetos do usuário, do mais antigo ao mais recente, com contagem de tarefas e tags |
| POST | `/projects` | Cria o projeto e retorna, com HTTP 201, o mesmo formato de um item da lista |
| GET | `/users` | Contas disponíveis para líder e membros, só com nome, iniciais, cor e cargo |
| GET | `/users/me/tags` | Catálogo de tags de projeto do usuário |
| POST | `/users/me/tags` | Cria uma tag com `name` (até 80 caracteres) e `color_hex` (#RRGGBB) |

Todas exigem um token de acesso. O POST de projetos exige `name` (até 120 caracteres) e `color_hex`, e
aceita `icon`, `description`, `status`, `due_at`, `lead_id`, `member_ids`, `tag_ids` e `body_json`. Sem
`due_at`, o prazo é de 30 dias. O token identifica o dono. Dono e líder sempre entram como membros, e o líder não ganha
permissão extra.

O `body_json` segue o formato do corpo da tarefa e vira o primeiro comentário do projeto. Um corpo sem texto
é ignorado. Projeto, membros, tags e comentário são gravados em uma única transação.

O `icon` é só o nome de um ícone, como `rocket`. A API confere o formato, mas não conhece a lista: sem ícone, ou
com um nome desconhecido, o web mostra o cubo. Se o projeto tem imagem, ela aparece no lugar do ícone.

Para mudar os ícones disponíveis, edite `apps/web/src/features/projects/constants/projectIcons.ts` com nomes do
[Phosphor](https://phosphoricons.com) e termos de busca em português. Depois rode `pnpm --filter web icons`, que
extrai só os desenhos usados.

As tags de projeto pertencem ao usuário e são reutilizadas entre os projetos dele. As tags de tarefa continuam
pertencendo ao projeto. Um nome repetido na lista do usuário retorna HTTP 409.

## Arquivos

As fotos de perfil e de projeto ficam no Cloudflare R2. O navegador envia o arquivo direto ao R2 por uma URL
assinada. Na confirmação, a API confere o conteúdo, converte para WebP de até 512 × 512 e publica. O original
não é guardado. Aceita PNG, JPEG, WebP, GIF (sem animação), AVIF, TIFF e SVG de até 5 MB.

| Método | Rota | Resultado |
|---|---|---|
| POST | `/files/uploads` | Recebe `original_name`, `mime_type` e `size_bytes`. Devolve `file_id` e `upload_url`, que vale 5 minutos |
| PUT | `/users/me/avatar` | Confirma o `file_id` como foto de perfil e devolve `avatar_url` |
| DELETE | `/users/me/avatar` | Remove a foto de perfil |
| PUT | `/projects/:projectId/image` | Confirma o `file_id` como foto do projeto e devolve `image_url` |
| DELETE | `/projects/:projectId/image` | Remove a foto do projeto |

Entre as duas etapas, o navegador faz `PUT` na `upload_url` com o mesmo tipo e tamanho declarados. Outro valor
recebe 403 do R2. Cada envio só pode ser confirmado uma vez, por quem o criou.

A tabela `stored_files` guarda só a chave do objeto. A URL é montada na resposta, então trocar de domínio não
altera o banco. O resto da API usa apenas o `StorageService` (`apps/api/src/storage`).

### Configuração do bucket

1. Preencha em `apps/api/.env` as variáveis `PUBLIC_STORAGE_BUCKET`, `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`,
   `STORAGE_SECRET_KEY` e `DEV_CDN_PUBLIC_URL`. Sem elas, a API não sobe. `CDN_PUBLIC_URL` tem prioridade quando
   preenchida. O domínio `r2.dev` tem limite de requisições, então produção precisa de domínio próprio.
2. Libere no CORS do bucket o método `PUT` e o cabeçalho `content-type` para a origem do web.
3. Crie uma regra de lifecycle que apague `uploads/` após 1 dia. Ela limpa os envios abandonados.

**Antes de produção:** hoje o original passa pelo bucket público, em `uploads/`, até a confirmação. Mova essa etapa
para um bucket privado antes de publicar o app ou de guardar qualquer arquivo privado. No R2, o acesso público vale
para o bucket inteiro: a coluna `visibility` sozinha não protege nada.

## Tarefas

A migration `0002_tasks` converte os cards em tarefas, preserva os IDs e substitui as
colunas pelo status de cada tarefa. Colunas antigas sem correspondência viram
`todo`. Para tarefas já concluídas, a última alteração estima a data de conclusão.
O PostgreSQL mantém `completed_at` pelo trigger `tasks_completion` ao entrar ou sair de
`done`. Use `pnpm db:migrate` para instalar também esse trigger.

O prazo (`due_date`) é uma data de calendário. Subtarefas contam individualmente
no progresso. Tags, dependências e tarefas principais usam chaves compostas para
impedir vínculos entre projetos.

### API de tarefas

Todas as rotas exigem um token de acesso e vínculo com o projeto da URL.

| Método | Rota | Resultado |
|---|---|---|
| GET | `/projects/:projectId/members` | Membros disponíveis para atribuição, com iniciais e cor |
| GET | `/projects/:projectId/tags` | Catálogo de tags do projeto |
| POST | `/projects/:projectId/tags` | Cria uma tag com `name` (até 80 caracteres) e `color_hex` (#RRGGBB) |
| GET | `/projects/:projectId/tasks` | Lista ordenada por status e posição, com responsável, tags e quantidade de anexos |
| POST | `/projects/:projectId/tasks` | Cria a tarefa no fim do status escolhido e retorna o registro com HTTP 201 |
| GET | `/projects/:projectId/tasks/:id` | Detalhes com subtarefas, bloqueadores e metadados públicos dos anexos |
| PATCH | `/projects/:projectId/tasks/:id` | Atualiza os campos enviados e retorna o registro |
| DELETE | `/projects/:projectId/tasks/:id` | Exclui a tarefa e retorna HTTP 204 |
| GET | `/projects/:projectId/tasks/:taskId/comments` | Comentários e respostas, do mais antigo ao mais recente, com o autor |
| POST | `/projects/:projectId/tasks/:taskId/comments` | Cria um comentário ou uma resposta e retorna o registro com HTTP 201 |

Qualquer membro pode criar tags. Nomes repetidos no mesmo projeto, ignorando maiúsculas
e espaços nas extremidades, retornam HTTP 409. A tag entra no catálogo imediatamente,
mesmo se a criação da tarefa for cancelada.

POST e PATCH de tarefas aceitam `tag_ids` como lista de IDs distintos do mesmo projeto.
O PATCH preserva os vínculos quando o campo é omitido e remove todos ao receber `[]`.
A gravação da tarefa e dos vínculos ocorre em uma única transação.

O POST de tarefas exige `title` com até 80 caracteres. O status inicial é `todo`, sem prioridade.
POST e PATCH aceitam `title`, `description_json`, `status`, `priority`, `assigned_to`
e `due_date` (AAAA-MM-DD). Envie `null` para limpar descrição, prioridade, responsável
ou prazo. O token identifica o autor. O banco preenche a data de conclusão.

O servidor devolve HTTP 409 com `blockers` se uma dependência aberta impedir a entrada
em `done`. Se a exclusão atingir subtarefas, o servidor devolve 409 com o código
`SUBTASKS_CONFIRMATION_REQUIRED`. Após confirmação explícita, repita o DELETE
com `?confirmSubtasks=true`. A exclusão também remove as subtarefas.

Criar, excluir, concluir ou reabrir uma tarefa invalida o cache de projetos de cada
membro após o commit da transação.

### Corpo da tarefa

O corpo é um documento JSON do Tiptap, salvo em `tasks.description_json` (`jsonb`). A API valida
os blocos, as marcas e os links, definidos em `packages/contracts/src/richText.ts`, e responde 400
ao que não reconhece ou 413 acima de 100 KB. A partir do documento, ela gera o texto puro de
`description`, usado na busca e no card; esse campo não é aceito na entrada. O documento vem só no
detalhe da tarefa e nas respostas de POST e PATCH.

Digite `/` para abrir o menu de blocos, ou use os atalhos: `#` a `####` (títulos), `-` e `1.`
(listas), `[]` (checklist), `>` (toggle), `"` (citação), ` ``` ` (código) e `---` (divisor). Dentro
de uma tabela, o menu também insere e exclui linhas e colunas. Na página da tarefa, o corpo é
salvo automaticamente. Se duas pessoas editarem ao mesmo tempo, vale a última gravação.

Para adicionar um bloco: inclua o nome em `RICH_TEXT_NODES`, a extensão em
`taskBodyExtensions.ts` e o item em `slashItems.ts`.

### Comentários

O POST recebe `body_json`, no mesmo formato e com a mesma validação do corpo da tarefa. Para
responder, envie também `parent_comment_id` com o ID do comentário que abriu a conversa. Só há um
nível de resposta: responder a uma resposta, ou a um comentário de outra tarefa, retorna 400, assim
como um comentário sem texto.

Os comentários ficam em `task_comments` e são removidos junto com a tarefa. Cada envio soma 1 em
`tasks.comments`, o número exibido no card, na mesma transação.

### Board

O quadro busca a lista de tarefas uma vez por projeto e agrupa os resultados
visíveis na ordem de `TASK_STATUSES`. Não há mais rotas `/columns` ou `/cards`.
Grupos sem tarefas ficam ocultos, inclusive durante a busca ou a filtragem.

Por padrão, cada coluna segue a prioridade: Urgente, Alta, Média, Baixa e, por último,
sem prioridade. Na mesma prioridade, o prazo mais próximo vem primeiro (vencidas no topo,
sem prazo no fim) e a criação mais recente desempata. A ordem é calculada na web, em
`applyTaskFilters.ts`, e não é salva no banco. Trocar o critério no menu **Ordenar** afeta
apenas a própria tela, até recarregar a página.

O campo `position` só desempata tarefas iguais no critério escolhido, seguido do ID. A API
continua a preenchê-lo para uma futura reordenação por arraste.

Arraste um card para outra coluna para mudar o status. Só dá para soltar em colunas visíveis; para
usar um status sem tarefas, altere-o na página da tarefa. Dentro da coluna, a ordem continua a do
menu **Ordenar**. O card muda na hora e volta, com um aviso, se a API recusar. No toque, segure o
card antes de mover. No teclado, use **Espaço** para pegar e soltar, as setas para mover e **Esc**
para cancelar.

Para levar o arrasto a outra tela, envolva-a em `TaskDragProvider`, use `useTaskDrag` no item e
`useTaskDrop` no destino. O destino informa o que muda na tarefa, como `{ status }` ou
`{ priority }`. Sensores e textos ficam em `apps/web/src/lib/dnd/dragConfig.ts`.

### Lista

Agrupada por status, a lista mostra os cinco grupos, mesmo vazios. Passe o mouse sobre a linha e
arraste pelo ícone de pontos para outro grupo, aberto ou recolhido, para mudar o status. No toque, o
ícone fica sempre visível. Nos outros agrupamentos, não há arrasto.

### Nova tarefa

Use **Nova tarefa** na barra das visualizações para começar em **To Do**, ou
o **+** de uma coluna para começar naquele status. O projeto atual vem selecionado.
Trocar o projeto limpa o responsável e as tags selecionadas. Depois de
criar em outro projeto, a confirmação oferece um link para o respectivo quadro.

O menu de três pontos permite definir um prazo sem horário. **Criar mais** mantém
projeto, status, prioridade, responsável e tags, limpando título, descrição e prazo
após o sucesso. Se o envio falhar, o formulário mantém os dados para nova tentativa.

Fora dos campos de texto, use **S** para status, **P** para prioridade, **A** para
responsável, **L** para tags e **Shift+P** para projeto. Nos seletores, use a busca, setas e Enter
ou o número indicado. **Ctrl+Enter** ou **⌘+Enter** envia o formulário.

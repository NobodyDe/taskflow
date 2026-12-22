# Corpo da tarefa com formatação — Plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development ou
> superpowers:executing-plans para implementar tarefa por tarefa. Os passos usam checkbox (`- [ ]`).

**Objetivo:** trocar a descrição em texto simples por um corpo formatado, com menu `/`, salvo como JSON.

**Arquitetura:** `@taskflow/contracts` define os blocos aceitos e a regra de links. A API valida o JSON,
grava em `jsonb` e gera o texto puro de `description`. A web edita com Tiptap num componente único, usado na
página da tarefa (com salvamento automático) e no modal Nova tarefa.

**Tecnologias:** Tiptap 3.35, NestJS 11, Drizzle + PostgreSQL 17, React 19, React Query 5, Tailwind 4.

**Spec:** `docs/superpowers/specs/2026-12-21-task-rich-body-design.md`

## Restrições globais

- Todos os pacotes `@tiptap/*` na mesma versão: `^3.35.3`.
- Links aceitos: `/^(https?:\/\/|mailto:|tel:)/i`. Espera do salvamento automático: 800 ms.
- Web: Prettier sem ponto e vírgula, só classes Tailwind, `interface` para objetos, sem comentários óbvios.
- Arquivos da web testados em Node importam com caminho relativo e extensão `.ts` (o alias `@/` não resolve).
- Textos da interface em pt-BR, exatamente como no spec.
- Nenhuma dependência nova de teste. O que depende de DOM é conferido no navegador.

## Foco da revisão

1. Clicar numa tarefa que termina em lista ou citação, sem digitar: não pode salvar (Tarefa 2).
2. Documento com bloco desconhecido: abre só leitura e não é apagado (Tarefa 3).
3. Sair da página antes dos 800 ms: salva, e reabrir mostra o texto novo (Tarefas 2 e 3).
4. Digitar durante uma gravação lenta: a versão mais nova é a última a ser gravada (Tarefa 2).
5. Corpo acima de 100 KB: mensagem clara e o texto continua na tela (Tarefas 1 e 3).

## Arquivos

| Arquivo | Responsabilidade |
|---|---|
| `packages/contracts/src/richText.ts` | Tipos do documento, blocos, marcas e `isSafeHref` |
| `apps/api/src/modules/tasks/rich-text/` | Validar o documento e extrair o texto puro |
| `apps/web/src/features/tasks/components/body/taskBodyExtensions.ts` | Blocos e atalhos do editor, sem UI |
| `.../body/slashItems.ts` · `slashMenu.ts` · `SlashMenu.tsx` | Itens e filtro · ligação com o Tiptap · visual |
| `.../body/TaskBodyEditor.tsx` · `taskBodyStyles.ts` | Editor reutilizável · classes Tailwind |
| `apps/web/src/features/tasks/utils/taskBody.ts` · `createAutosave.ts` | Funções puras do corpo · fila de gravação |
| `.../components/detail/TaskDescription.tsx` | Corpo na página: salvamento e estado |

---

### Tarefa 0: Preparar a branch

- [ ] Rodar `pnpm --filter web build`, `lint` e `test` com o trabalho pendente em `feat/task-detail-page`. Esperado: sem erros.
- [ ] Commitar esse trabalho: `feat(web): cria a página de detalhes da tarefa`.
- [ ] Criar `feat/task-rich-body` a partir dela e commitar spec e plano: `docs: define o corpo formatado das tarefas`.

---

### Tarefa 1: Contrato, banco e API

**Arquivos:**
- Criar: `packages/contracts/src/richText.ts`, `packages/contracts/test/richText.test.mjs`
- Criar: `apps/api/src/modules/tasks/rich-text/{is-rich-text-doc,rich-text-to-text}.ts` e um `.spec.ts` para cada
- Criar: `apps/api/drizzle/0003_*.sql` (gerado)
- Modificar: `packages/contracts/src/{index,task}.ts`, `apps/api/src/db/schema/tasks.ts`,
  `apps/api/src/modules/tasks/{dto/create-task.dto,tasks.service,tasks.repository}.ts`, `apps/api/test/app.e2e-spec.ts`

**Interfaces produzidas:**

```ts
export const RICH_TEXT_NODES = [
  'doc', 'paragraph', 'text', 'hardBreak', 'heading', 'bulletList', 'orderedList', 'listItem',
  'taskList', 'taskItem', 'details', 'detailsSummary', 'detailsContent', 'blockquote', 'codeBlock',
  'horizontalRule', 'table', 'tableRow', 'tableHeader', 'tableCell',
] as const
export const RICH_TEXT_MARKS = ['bold', 'italic', 'underline', 'strike', 'code', 'link'] as const
export function isSafeHref(href: string): boolean
export interface RichTextMark { type: string; attrs?: Record<string, unknown> }
export interface RichTextNode {
  type: string
  attrs?: Record<string, unknown>
  content?: RichTextNode[]
  marks?: RichTextMark[]
  text?: string
}
export interface RichTextDoc extends RichTextNode { type: 'doc' }
```

- Em `task.ts`: `TaskWithBody extends Task { description_json: RichTextDoc | null }`; `TaskDetails` estende
  `TaskWithBody`; `CreateTaskInput` ganha `description_json?: RichTextDoc | null`. `description` ainda é
  aceito na entrada até a Tarefa 5.
- Na API: `isRichTextDoc(value: unknown): value is RichTextDoc`, decorator `IsRichTextDoc()` e
  `richTextToText(doc: RichTextDoc): string | null`.

- [ ] **Passo 1: testes que falham (unitários)**

```ts
// is-rich-text-doc.spec.ts
const doc = (...content: unknown[]) => ({ type: 'doc', content });
const text = (value: string, marks?: unknown[]) => ({ type: 'text', text: value, marks });
const link = (href: unknown) => doc({ type: 'paragraph', content: [text('x', [{ type: 'link', attrs: { href } }])] });

it.each([
  doc({ type: 'paragraph' }),
  doc({ type: 'taskList', content: [{ type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph' }] }] }),
  link('https://a.b'), link('mailto:a@b.c'),
])('aceita %j', (value) => expect(isRichTextDoc(value)).toBe(true));

it.each([
  'texto', [], {}, { type: 'paragraph' }, doc({ type: 'video' }), doc({ type: 'doc', content: [] }), doc(null),
  doc({ type: 'paragraph', content: 'x' }), doc({ type: 'paragraph', content: [text('')] }),
  doc({ type: 'paragraph', content: [text('x', [{ type: 'color' }])] }),
  link('javascript:alert(1)'), link('/relativo'), link(undefined),
])('recusa %j', (value) => expect(isRichTextDoc(value)).toBe(false));
```

```ts
// rich-text-to-text.spec.ts — título "Meta", parágrafo "a" em negrito + "b", quebra de linha e "c",
// checklist "feito", toggle "Título" com "dentro", tabela 1x2 "A" e "B"
expect(richTextToText(completo)).toBe('Meta\nab\nc\nfeito\nTítulo\ndentro\nA\nB');
expect(richTextToText({ type: 'doc', content: [{ type: 'horizontalRule' }] })).toBeNull();
```

`richText.test.mjs`: `isSafeHref` aceita `HTTPS://a.b` e `tel:+55`; recusa `javascript:alert(1)`,
` javascript:x`, `data:text/html,x`, `//a.b` e `''`. Conferir as listas em ESM e CJS, como em `exports.test.mjs`.

- [ ] **Passo 2:** `pnpm --filter @taskflow/contracts build` e `pnpm --filter api test rich-text`. Esperado: falha por módulo inexistente.
- [ ] **Passo 3: implementar** contrato, validador e extrator. Cada bloco de texto termina em `\n`, `hardBreak` vale `\n`, linhas vazias repetidas viram uma e o resultado passa por `trim()`. Rodar de novo. Esperado: passa.
- [ ] **Passo 4: teste e2e que falha** — `it('salva o corpo formatado e gera o texto da descrição')`:
  - POST com `description_json` (parágrafo "Olá") → 201, `description: 'Olá'` e o mesmo `description_json`.
  - GET da lista → tem `description: 'Olá'` e **não** tem a chave `description_json`.
  - GET do detalhe → traz `description_json`; uma subtarefa com corpo aparece em `subtasks` sem essa chave.
  - PATCH `{ title: 'Novo' }` → corpo e texto preservados. PATCH `{ description_json: null }` → os dois `null`.
  - PATCH com nó `video` e com link `javascript:` → 400. PATCH com 101 KB de texto → 413.
- [ ] **Passo 5: implementar.** Coluna `description_json: jsonb('description_json').$type<RichTextDoc>()`; `pnpm --filter api db:generate`. Esperado: o SQL contém só `ALTER TABLE "tasks" ADD COLUMN "description_json" jsonb;`. Depois `pnpm db:migrate`. No serviço, `description` é derivada sempre que `description_json` vier no DTO. No repositório, excluir a coluna de `findAll`, `subtasks` e `blocker`.
- [ ] **Passo 6:** em paralelo, `pnpm --filter api test`, `test:e2e --runInBand`, `lint` e `exec tsc --noEmit`. Esperado: tudo passa.
- [ ] **Passo 7: commit** `feat(api): salva o corpo formatado das tarefas em jsonb`.

---

### Tarefa 2: Núcleo do editor na web (sem tela)

**Arquivos:**
- Criar: `components/body/taskBodyExtensions.ts`, `utils/taskBody.ts`, `utils/createAutosave.ts` (em `apps/web/src/features/tasks/`)
- Teste: `apps/web/test/{taskBody,createAutosave}.test.mjs`
- Modificar: `apps/web/package.json`

**Consome:** `RICH_TEXT_NODES`, `RICH_TEXT_MARKS`, `isSafeHref`, `RichTextDoc`.

**Produz:**

```ts
export const taskBodyExtensions: Extensions
export function textToBody(text: string | null): RichTextDoc | null
export function cleanBody(doc: RichTextDoc): RichTextDoc | null
export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error'
export interface Autosave<T> { schedule(value: T): void; flush(): Promise<void>; hasUnsaved(): boolean }
export function createAutosave<T>(options: {
  delay: number
  save: (value: T) => Promise<unknown>
  onStatus: (status: AutosaveStatus, error?: unknown) => void
}): Autosave<T>
```

- [ ] **Passo 1:** instalar em `web`: `@tiptap/{core,pm,react,starter-kit,suggestion,extensions,extension-list,extension-table,extension-details,extension-text-style,extension-blockquote,extension-hard-break}@^3.35.3` e `@floating-ui/dom`.
- [ ] **Passo 2: testes que falham**
  - `taskBody`: os nós e as marcas de `getSchema(taskBodyExtensions)` são iguais, como conjunto, a `RICH_TEXT_NODES` e `RICH_TEXT_MARKS`.
  - `textToBody('a\n\nb')` → três parágrafos, o do meio sem `content`; `textToBody(null)` e `textToBody('  ')` → `null`.
  - `cleanBody` remove parágrafos vazios só do fim; citação + parágrafo vazio fica igual à citação sozinha; documento só com parágrafos vazios → `null`; documento só com divisor continua.
  - `createAutosave` (com `mock.timers`): duas chamadas em 800 ms gravam uma vez, com o último valor; `flush()` grava na hora; `flush()` sem pendência não chama `save`; com uma gravação em andamento, `b` e `c` resultam em gravações `a`, `c`, nesta ordem e sem sobreposição; após falha, o status é `error`, `hasUnsaved()` é `true` e `flush()` tenta o mesmo valor; valor novo digitado durante uma gravação que falha substitui o antigo.
- [ ] **Passo 3:** `pnpm --filter web test`. Esperado: falha por módulo inexistente.
- [ ] **Passo 4: implementar.** Pontos já validados em teste:
  - `StarterKit` com `heading.levels: [1, 2, 3, 4]`, `link: { openOnClick: false, defaultProtocol: 'https', isAllowedUri: isSafeHref }`, `blockquote: false`, `hardBreak: false`.
  - Citação: `Blockquote.extend` com `wrappingInputRule({ find: /^\s*["“]\s$/, type: this.type })`.
  - Toggle: `Details.extend` com `InputRule` em `/^\s*>\s$/` que faz `chain().deleteRange(range).setDetails().run()`.
  - `HardBreak` só com `Shift-Enter`, porque o padrão também captura Ctrl+Enter, usado para criar a tarefa.
  - `TaskItem.configure({ nested: true })`, `TableKit`, `DetailsSummary`, `DetailsContent`.
- [ ] **Passo 5:** `pnpm --filter web test` e `build`. Esperado: passa.
- [ ] **Passo 6: commit** `feat(web): define os blocos e o salvamento automático do corpo da tarefa`.

---

### Tarefa 3: Editor na página da tarefa

**Arquivos:**
- Criar: `components/body/{TaskBodyEditor.tsx,taskBodyStyles.ts}`, `components/detail/TaskDescription.tsx`
- Modificar: `components/detail/TaskDetailContent.tsx` (sai o textarea da descrição e seu estado), `features/tasks/api.ts`
- Teste: `apps/web/test/taskBody.test.mjs`

**Produz:**

```ts
interface TaskBodyEditorProps {
  value: RichTextDoc | null
  fallbackText: string | null
  editable?: boolean
  onChange: (value: RichTextDoc | null) => void
  onBlur?: () => void
  className?: string
}
export default function TaskBodyEditor(props: TaskBodyEditorProps): ReactNode
export function useSaveTaskBody(task: Task): UseMutationResult<TaskWithBody, Error, RichTextDoc | null>
export function bodySaveError(status: number | null): string   // em utils/taskBody.ts
```

- [ ] **Passo 1: teste que falha:** `bodySaveError(413)` → `'A descrição ficou grande demais. Reduza o texto para salvar.'`; `bodySaveError(null)` e `bodySaveError(500)` → `'Não foi possível salvar a descrição.'`.
- [ ] **Passo 2: `TaskBodyEditor`.**
  - Conteúdo inicial: `value ?? textToBody(fallbackText)`. `aria-label="Descrição da tarefa"` e placeholder "Digite / para ver os blocos…".
  - Guardar `JSON.stringify(cleanBody(editor.getJSON()))` como referência e só chamar `onChange` quando esse valor mudar. É o que evita salvar ao clicar.
  - `value` novo: normalizar por `editor.schema.nodeFromJSON(value).toJSON()` antes de comparar, porque o `jsonb` reordena chaves. Aplicar com `setContent(..., { emitUpdate: false })` só se for diferente, o editor estiver sem foco e não houver mudança local pendente.
  - `enableContentCheck: true`. Em `onContentError`, renderizar `fallbackText` como texto, com o aviso "Esta descrição usa um formato que esta versão não reconhece. Recarregue a página.", sem chamar `onChange`.
- [ ] **Passo 3: `useSaveTaskBody`.** No sucesso: `cancelQueries` e `setQueryData` do detalhe com a resposta mesclada, depois invalidar a lista. Não recarregar o detalhe: uma resposta antiga poderia sobrescrever o cache.
- [ ] **Passo 4: `TaskDescription`.** Liga editor e `createAutosave` com 800 ms. `flush()` no blur e na desmontagem. `beforeunload` só enquanto `hasUnsaved()`. Estado em `role="status"`; erro em `role="alert"` com o botão "Tentar novamente".
- [ ] **Passo 5:** `pnpm --filter web test`, `build` e `lint`. Esperado: passa.
- [ ] **Passo 6: conferir no navegador:** cada atalho do spec; tarefa antiga abre com o texto; clicar sem digitar não gera PATCH; digitar e voltar ao quadro antes de 800 ms, reabrir e ver o texto; com a rede lenta, digitar durante a gravação sem perder letras; com a API parada, erro e "Tentar novamente"; nó desconhecido gravado direto no banco abre só leitura.
- [ ] **Passo 7: commit** `feat(web): edita o corpo formatado na página da tarefa`.

---

### Tarefa 4: Menu `/`

**Arquivos:**
- Criar: `components/body/{slashItems.ts,slashMenu.ts,SlashMenu.tsx}`, `apps/web/src/lib/normalizeText.ts`
- Modificar: `components/body/TaskBodyEditor.tsx`, `components/create/TaskPicker.tsx` (usa `normalizeText`)
- Teste: `apps/web/test/slashItems.test.mjs`

**Produz:**

```ts
export interface SlashItem {
  id: string; label: string; aliases: string[]; hint?: string; icon: LucideIcon
  scope?: 'table' | 'outside-table'
  run: (editor: Editor, range: Range) => void
}
export function filterSlashItems(query: string, inTable: boolean): SlashItem[]
export const slashMenu: Extension
```

- [ ] **Passo 1: testes que falham**
  - `filterSlashItems('', false)` → ids nesta ordem: `text, h1, h2, h3, h4, bullet, ordered, task, toggle, table, quote, code, divider`.
  - `filterSlashItems('', true)` → começa por `row-below, column-right, delete-row, delete-column, delete-table` e não contém `table`.
  - Busca: `'titulo'` → `h1` a `h4`; `'heading 2'` → `h2`; `'todo'` e `'checkbox'` → `task`; `'citação'` e `'quote'` → `quote`; `'zzz'` → vazio.
- [ ] **Passo 2: implementar itens e filtro.** Rótulos e dicas são os da tabela do spec. A tabela nasce 3×3 com cabeçalho.
- [ ] **Passo 3: ligar ao Tiptap** com `@tiptap/suggestion`: `char: '/'`, `allowSpaces: true`, `strategy: 'fixed'`, e `allow` falso em `codeBlock` e `detailsSummary`. Fechar quando a busca não tiver resultado e contiver espaço, para "/ " em texto comum não prender o menu. `ReactRenderer` + `props.mount`.
- [ ] **Passo 4: visual** conforme a imagem de referência: ícone, nome, dica à direita, rolagem e rodapé fixo "Fechar menu · esc". Mesmas cores do `TaskPicker`. `role="listbox"` e `option`, item ativo sempre visível, `onMouseDown` com `preventDefault` para manter o foco. O contêiner leva `data-slash-menu` e `pointer-events-auto z-[60]`, usados na Tarefa 5.
- [ ] **Passo 5:** `pnpm --filter web test`, `build` e `lint`. Esperado: passa. No navegador: teclado e mouse, menu perto do fim da tela, `e/ou` e `https://` não abrem o menu, ações de linha e coluna na tabela.
- [ ] **Passo 6: commit** `feat(web): adiciona o menu de blocos ao corpo da tarefa`.

---

### Tarefa 5: Modal Nova tarefa e limpeza do contrato

**Arquivos:**
- Modificar: `components/create/{CreateTaskModal.tsx,taskDraft.ts}`, `apps/web/test/taskDraft.test.mjs`,
  `packages/contracts/src/task.ts`, `apps/api/src/modules/tasks/dto/create-task.dto.ts`, `apps/api/test/app.e2e-spec.ts`, `README.md`

- [ ] **Passo 1: testes que falham.** Em `taskDraft`, `description` vira `description_json`: começa `null`, é enviado como está e "Criar mais" o limpa. No e2e, enviar `description` no POST ou PATCH → 400; os casos atuais com `'Entrega'` passam a enviar o documento equivalente.
- [ ] **Passo 2: remover** `description` de `CreateTaskInput` e do DTO, e atualizar `taskDraft.ts`.
- [ ] **Passo 3: modal.**
  - `TaskBodyEditor` via `lazy()`, para o quadro não carregar os 161 KB; o espaço reservado tem a mesma altura (88 px).
  - `editable={!create.isPending}`, porque `fieldset disabled` não trava `contenteditable`.
  - `handleKey` ignora alvo com `isContentEditable`, senão digitar "s" abre o menu de status.
  - Esc com o menu `/` aberto fecha só o menu, e clicar em `[data-slash-menu]` não fecha o modal (`onEscapeKeyDown` e `onInteractOutside`).
  - "Criar mais" recria o editor com uma `key` incrementada.
- [ ] **Passo 4: README.** Atualizar os campos aceitos por POST e PATCH, os blocos e atalhos, e a regra de `description` gerada.
- [ ] **Passo 5:** em paralelo, testes, lint e build dos três pacotes e o e2e. Esperado: tudo passa.
- [ ] **Passo 6: conferir no navegador:** criar com checklist e tabela e abrir a tarefa; busca do quadro acha um texto de dentro do toggle; card mostra o preview; S, P, A e L no corpo só digitam; Ctrl+Enter cria sem linha extra; "Criar mais" limpa o corpo.
- [ ] **Passo 7: commit** `feat(web): usa o corpo formatado ao criar tarefas`.

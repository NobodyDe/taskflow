# Arrastar tarefas (drag and drop) — Plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:executing-plans para implementar tarefa por
> tarefa. Os passos usam checkbox (`- [ ]`).

**Objetivo:** arrastar tarefas pelo app, começando por mudar o status ao soltar o card em outra coluna do quadro.

**Arquitetura:** a configuração da biblioteca fica em `lib/dnd`, sem saber o que é uma tarefa. Em
`features/tasks/dnd`, um provider e dois hooks servem a qualquer tela. **O destino declara o que muda**: a
coluna Review entrega `{ status: 'review' }`, um grupo de prioridade entrega `{ priority: 'high' }`. Quem
solta não precisa saber em que tela está.

**Tecnologias:** `@dnd-kit/react` 0.5.4, React 19, React Query 5. A API não muda: usa o PATCH que já existe.

## Biblioteca escolhida

Dados do npm em 26/12/2026. Tamanho medido com esbuild (minificado + gzip, sem o React).

| | Tamanho | Última versão | Teclado e leitor de tela | Observação |
|---|---|---|---|---|
| **`@dnd-kit/react` 0.5.4** | 35 kB | 12/12/2026 | Incluídos | Serve para quadro, lista e calendário. Ainda não chegou à 1.0 |
| `@dnd-kit/core` 6.3.1 | 14 kB | 05/12/2024 | Incluídos | A documentação a chama de "Legacy" |
| `pragmatic-drag-and-drop` 4.0.2 | 10 kB | 20/12/2026 | Por nossa conta | No Windows, a prévia acima de 280 px fica quase transparente; nossos cards chegam a 352 px |
| `@hello-pangea/dnd` 18.0.1 | 31 kB | 09/02/2025 | Incluídos | Feita só para listas e colunas |
| `react-dnd` 16.0.1 | não medido | 19/04/2022 | Por nossa conta | Sem versão nova desde 2022 |

Risco aceito: antes da 1.0, uma versão menor pode quebrar a API. Por isso a versão é exata (sem `^`) e só
`lib/dnd` e `features/tasks/dnd` importam a biblioteca. Trocá-la depois mexe em 3 arquivos.

## O que o protótipo mostrou

Protótipo descartável com React 19, React Query e API simulada de 400 ms, no Chromium:

- Sem configuração, o card **não arrasta**: a biblioteca ignora `<button>`, e o nosso card é um. Resolve-se
  passando o botão como `handleRef`.
- Clique e Enter continuam abrindo a tarefa. A lixeira não inicia o arrasto.
- No toque, segurar 250 ms arrasta; deslizar rápido, não.
- Com 200 cards, só o card arrastado renderizou de novo durante o movimento (95% dos quadros em até 7,1 ms).
- **Dois arrastes seguidos:** recarregar a lista após cada um fez o segundo card voltar por um instante para a
  coluna antiga (6 de 6). Recarregar só depois do último corrigiu (6 de 6).

## Restrições globais

- `@dnd-kit/react` e `@dnd-kit/dom` na mesma versão exata: `0.5.4`.
- Arrastar **entre** colunas muda o status. Dentro da coluna, a ordem segue o menu **Ordenar**; não há reordenação manual.
- To Do também é destino, como as demais colunas visíveis.
- Textos em pt-BR. Web: Prettier sem ponto e vírgula, só Tailwind, sem comentários óbvios.
- Arquivos testados em Node não usam o alias `@/` em imports de valor.

## Decisão sobre as colunas

As colunas continuam aparecendo só quando têm tarefa. O arrasto vale entre as colunas visíveis, então
`groupBoardTasks` e `board.test.mjs` não mudam. Para um status sem tarefas, usa-se o seletor da tarefa.

## Arquivos

| Arquivo (em `apps/web/src`) | Responsabilidade |
|---|---|
| `lib/dnd/dragConfig.ts` | Sensores (mouse, toque, teclado) e anúncios em português |
| `features/tasks/dnd/changedFields.ts` | Função pura: o que muda de fato; `null` se soltou no mesmo lugar |
| `features/tasks/dnd/useTaskDnd.ts` | `useTaskDrag(task)` e `useTaskDrop(id, data)` |
| `features/tasks/dnd/TaskDragProvider.tsx` | Recebe a soltura, salva e mostra o erro |
| `features/tasks/api.ts` | `useMoveTask`: atualização otimista e desfazer |
| `features/tasks/utils/formatUpdateError.ts` | Mensagem de erro, extraída de `TaskDetailPage` |

Os trechos abaixo passaram em `tsc` e ESLint em uma cópia do repositório.

---

### Tarefa 0: Preparar a branch

- [x] Criar `feat/task-drag-and-drop` a partir de `origin/main`.
- [x] `pnpm --filter web add -E @dnd-kit/react@0.5.4 @dnd-kit/dom@0.5.4`
- [ ] Commitar este plano: `docs: planeja o arrasto de tarefas`.

### Tarefa 1: Configuração compartilhada

- [x] Escrever `test/changedFields.test.mjs` e ver falhar: mesmo status devolve `null`; status diferente devolve
  só o que mudou; `priority: null` conta como mudança quando havia prioridade.
- [x] Criar `features/tasks/dnd/changedFields.ts`:

```ts
import type { TaskSummary } from '@taskflow/contracts'

export type TaskMoveChanges = Partial<Pick<TaskSummary, 'status' | 'priority' | 'due_date'>>

export function changedFields(task: TaskSummary, changes: TaskMoveChanges): TaskMoveChanges | null {
  const entries = Object.entries(changes).filter(
    ([field, value]) => task[field as keyof TaskMoveChanges] !== value
  )
  return entries.length ? Object.fromEntries(entries) : null
}
```

- [x] Criar `lib/dnd/dragConfig.ts`:

```ts
import {
  Accessibility,
  KeyboardSensor,
  PointerActivationConstraints,
  PointerSensor,
  type DragEndEvent,
  type DragDropManagerInput,
} from '@dnd-kit/dom'

const { Delay, Distance } = PointerActivationConstraints

export const dragSensors: DragDropManagerInput['sensors'] = [
  PointerSensor.configure({
    // No toque, segurar 250 ms separa arrastar de rolar a página. No mouse, 5 px separam arrastar de clicar.
    activationConstraints: ({ pointerType }) =>
      pointerType === 'touch'
        ? [new Delay({ value: 250, tolerance: 5 })]
        : [new Distance({ value: 5 })],
  }),
  KeyboardSensor.configure({
    offset: { x: 260, y: 80 },
    // Enter continua abrindo a tarefa.
    keyboardCodes: {
      start: ['Space'],
      end: ['Space'],
      cancel: ['Escape'],
      up: ['ArrowUp'],
      down: ['ArrowDown'],
      left: ['ArrowLeft'],
      right: ['ArrowRight'],
    },
  }),
]

type DragOperation = Pick<DragEndEvent, 'operation'>

function labelOf(item: DragOperation['operation']['source' | 'target']) {
  return String(item?.data.label ?? '')
}

export const dragPlugins: DragDropManagerInput['plugins'] = (defaults) => [
  ...defaults,
  Accessibility.configure({
    screenReaderInstructions: {
      draggable: 'Pressione Espaço para mover, use as setas e Espaço para soltar. Esc cancela.',
    },
    announcements: {
      dragstart: ({ operation }: DragOperation) => `Movendo ${labelOf(operation.source)}.`,
      dragover: ({ operation }: DragOperation) =>
        operation.target ? `Sobre ${labelOf(operation.target)}.` : undefined,
      dragend: ({ operation, canceled }: DragEndEvent) =>
        canceled || !operation.target
          ? 'Movimento cancelado.'
          : `${labelOf(operation.source)} solta em ${labelOf(operation.target)}.`,
    },
  }),
]
```

- [x] Criar `features/tasks/dnd/useTaskDnd.ts`:

```ts
import { useDraggable, useDroppable } from '@dnd-kit/react'
import type { TaskSummary } from '@taskflow/contracts'
import type { TaskMoveChanges } from './changedFields'

const TASK = 'task'

export interface TaskDragData extends Record<string, unknown> {
  label: string
  task: TaskSummary
}

export interface TaskDropData extends Record<string, unknown> {
  label: string
  changes: TaskMoveChanges
}

export function useTaskDrag(task: TaskSummary) {
  return useDraggable<TaskDragData>({
    id: task.id,
    type: TASK,
    data: { label: task.title, task },
  })
}

export function useTaskDrop(id: string, data: TaskDropData) {
  return useDroppable<TaskDropData>({ id, accept: TASK, data })
}
```

- [x] Rodar `test`, `tsc` e `lint`.
- [ ] Commit: `feat(web): configura o arrasto de tarefas`.

### Tarefa 2: Salvar o movimento

- [x] Em `features/tasks/api.ts`, importar `TaskMoveChanges` e adicionar:

```ts
const moveTaskKey = (projectId: string) => ['move-task', projectId] as const

interface MoveTaskInput {
  task: TaskSummary
  changes: TaskMoveChanges
}

export function useMoveTask(projectId: string) {
  const client = useQueryClient()
  const refresh = useRefreshTasks(projectId)
  const queryKey = taskKeys.list(projectId)
  const mutationKey = moveTaskKey(projectId)

  function patchTask(taskId: string, fields: TaskMoveChanges) {
    client.setQueryData<TaskSummary[]>(queryKey, (tasks) =>
      tasks?.map((task) => (task.id === taskId ? { ...task, ...fields } : task))
    )
  }

  return useMutation({
    mutationKey,
    mutationFn: ({ task, changes }: MoveTaskInput) => updateTask(projectId, task.id, changes),
    onMutate: async ({ task, changes }) => {
      await client.cancelQueries({ queryKey })
      patchTask(task.id, changes)
    },
    onError: (_error, { task }) => {
      const { status, priority, due_date } = task
      patchTask(task.id, { status, priority, due_date })
    },
    // Só o último movimento recarrega: antes disso, a lista da API ainda não tem os demais.
    onSettled: () => (client.isMutating({ mutationKey }) === 1 ? refresh(true) : undefined),
  })
}
```

- [x] Mover `formatUpdateError` de `TaskDetailPage.tsx` para `features/tasks/utils/formatUpdateError.ts` e importar nos dois lugares.
  Ela já lista as tarefas bloqueadoras quando a API responde 409.
- [x] Criar `features/tasks/dnd/TaskDragProvider.tsx`:

```tsx
import { useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { DragDropProvider, type DragEndEvent } from '@dnd-kit/react'
import { useMoveTask } from '@/features/tasks/api'
import { formatUpdateError } from '@/features/tasks/utils/formatUpdateError'
import { dragPlugins, dragSensors } from '@/lib/dnd/dragConfig'
import { changedFields } from './changedFields'
import type { TaskDragData, TaskDropData } from './useTaskDnd'

interface TaskDragProviderProps {
  projectId: string
  children: ReactNode
}

export default function TaskDragProvider({ projectId, children }: TaskDragProviderProps) {
  const { mutateAsync: moveTask } = useMoveTask(projectId)
  const [error, setError] = useState<unknown>(null)

  function handleDragEnd({ canceled, operation }: DragEndEvent) {
    if (canceled || !operation.source || !operation.target) return
    const { task } = operation.source.data as TaskDragData
    const changes = changedFields(task, (operation.target.data as TaskDropData).changes)
    if (!changes) return
    // O estado da mutation só reflete o último movimento; a promessa avisa a falha de cada um.
    moveTask({ task, changes }).catch(setError)
  }

  return (
    <DragDropProvider sensors={dragSensors} plugins={dragPlugins} onDragEnd={handleDragEnd}>
      {children}
      {error !== null && (
        <div
          role="alert"
          className="fixed right-4 bottom-4 z-40 flex max-w-[min(26rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border border-red-500/25 bg-[#212123] py-3 pr-3 pl-4 text-sm text-red-300 shadow-xl"
        >
          <p className="min-w-0 wrap-anywhere">{formatUpdateError(error)}</p>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={() => setError(null)}
            className="p-0.5 text-zinc-400 hover:text-white"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </DragDropProvider>
  )
}
```

- [ ] Commit: `feat(web): salva o movimento da tarefa com atualização otimista`.

### Tarefa 3: Quadro

- [x] `Board.tsx`: envolver as colunas em `<TaskDragProvider projectId={projectId}>` e trocar `items-start` por
  `items-stretch`, para a coluna inteira aceitar a soltura.
- [x] `Column.tsx`: ligar `ref` na `<section>` e realçar com `isDropTarget`:

```tsx
const { ref, isDropTarget } = useTaskDrop(`status:${status}`, { label, changes: { status } })
```

- [x] `Card.tsx`: `ref` no `<article>`, `handleRef` no botão principal, sombra e cursor com `isDragSource`:

```tsx
const { ref, handleRef, isDragSource } = useTaskDrag(task)
```

- [ ] Commit: `feat(web): muda o status ao arrastar o card entre colunas`.

### Tarefa 4: Conferir e documentar

No navegador, com a API real:

- [x] Mover entre colunas visíveis e recarregar a página: o status continua.
- [x] Mover uma tarefa bloqueada para Done: o card volta e o aviso cita a bloqueadora.
- [x] Mover dois cards em sequência rápida: nenhum volta para a coluna antiga.
- [x] Mover com a busca ativa.
- [x] Mover com filtro ativo.
- [x] Teclado: Espaço, setas, Espaço. Limite conhecido: o passo é fixo em 260 px, então colunas largas podem pedir
  duas setas e colunas fora da tela nem sempre são alcançadas.
- [x] Toque: rolar o quadro continua funcionando.
- [ ] Toque: segurar e arrastar no app real (conferido só no protótipo).
- [x] Entrar e sair de Done atualiza o progresso do projeto.
- [x] README: seção Board (arrasto, teclado e uso em outras telas).
- [ ] Commit: `docs: documenta o arrasto de tarefas`.

---

## Próximas telas (fora deste plano)

| Tela | Destino | O que entrega | Falta |
|---|---|---|---|
| Lista agrupada por status | `TaskListGroup` | `{ status }` | Feito: arrasto pelo ícone da linha |
| Lista agrupada por prioridade | `TaskListGroup` | `{ priority }` | Só ligar os hooks |
| Lista agrupada por responsável | `TaskListGroup` | `{ assigned_to }` | Atualizar também `assignee` no cache, que é um objeto |
| Calendário | Dia | `{ due_date }` | A tela ainda é um placeholder |
| Reordenar dentro da coluna | Card | `position` | API nova e uma ordenação "Manual" |

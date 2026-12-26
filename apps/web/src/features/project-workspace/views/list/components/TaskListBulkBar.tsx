import { useState } from 'react'
import { ChevronDown, Loader2, Trash2, X } from 'lucide-react'
import { PRIORITIES, TASK_STATUSES, type Priority, type TaskStatus } from '@taskflow/contracts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useBulkUpdateTasks } from '@/features/tasks/api'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'

interface TaskListBulkBarProps {
  projectId: string
  selectedIds: string[]
  onClearSelection: () => void
  onRequestDelete: () => void
}

export default function TaskListBulkBar({
  projectId,
  selectedIds,
  onClearSelection,
  onRequestDelete,
}: TaskListBulkBarProps) {
  const [feedback, setFeedback] = useState<string | null>(null)
  const bulkUpdate = useBulkUpdateTasks(projectId)
  const count = selectedIds.length

  if (count === 0) return null

  function updateStatus(status: TaskStatus) {
    setFeedback(null)
    bulkUpdate.mutate(
      { taskIds: selectedIds, changes: { status } },
      {
        onSuccess(result) {
          if (result.failedIds.length > 0) {
            setFeedback(`Falha ao atualizar ${result.failedIds.length} tarefa(s).`)
          } else {
            onClearSelection()
          }
        },
        onError() {
          setFeedback('Não foi possível atualizar o status.')
        },
      }
    )
  }

  function updatePriority(priority: Priority | null) {
    setFeedback(null)
    bulkUpdate.mutate(
      { taskIds: selectedIds, changes: { priority } },
      {
        onSuccess(result) {
          if (result.failedIds.length > 0) {
            setFeedback(`Falha ao atualizar ${result.failedIds.length} tarefa(s).`)
          } else {
            onClearSelection()
          }
        },
        onError() {
          setFeedback('Não foi possível atualizar a prioridade.')
        },
      }
    )
  }

  return (
    <div
      role="region"
      aria-label="Ações em lote"
      className="fixed bottom-5 left-1/2 z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center gap-2 rounded-xl border border-white/15 bg-[#18181b]/95 px-3 py-2 text-xs shadow-2xl backdrop-blur-md"
    >
      <span className="inline-flex items-center gap-1.5 px-1 font-semibold text-foreground tabular-nums">
        {bulkUpdate.isPending && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
        {count} {count === 1 ? 'selecionada' : 'selecionadas'}
      </span>

      <span className="h-4 w-px bg-white/10" aria-hidden />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={bulkUpdate.isPending}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] disabled:opacity-50"
          >
            <span>Status</span>
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" side="top" className="w-44">
          <DropdownMenuLabel>Alterar status</DropdownMenuLabel>
          {TASK_STATUSES.map((status) => (
            <DropdownMenuItem key={status} onSelect={() => updateStatus(status)}>
              <TaskStatusIcon status={status} />
              <span>{TASK_STATUS_CONFIG[status].label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            disabled={bulkUpdate.isPending}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] disabled:opacity-50"
          >
            <span>Prioridade</span>
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" side="top" className="w-44">
          <DropdownMenuLabel>Alterar prioridade</DropdownMenuLabel>
          {[null, ...PRIORITIES].map((priority) => (
            <DropdownMenuItem
              key={priority ?? 'none'}
              onSelect={() => updatePriority(priority)}
            >
              <TaskPriorityIcon
                priority={priority}
                colored={priority !== null}
                className="size-3.5"
              />
              <span>{priority ? TASK_PRIORITY_CONFIG[priority].label : NO_PRIORITY.label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        type="button"
        disabled={bulkUpdate.isPending}
        onClick={onRequestDelete}
        className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-50"
      >
        <Trash2 className="size-3.5" aria-hidden />
        <span>Excluir</span>
      </button>

      {feedback && (
        <span role="alert" className="text-red-300">
          {feedback}
        </span>
      )}

      <span className="h-4 w-px bg-white/10" aria-hidden />

      <button
        type="button"
        onClick={onClearSelection}
        disabled={bulkUpdate.isPending}
        aria-label="Limpar seleção"
        title="Limpar seleção"
        className="grid size-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground disabled:opacity-50"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </div>
  )
}

import { useState } from 'react'
import { AlertDialog } from 'radix-ui'
import type { Task } from '@taskflow/contracts'
import { useDeleteTask } from '@/features/tasks/api'
import { ApiError } from '@/lib/api-client'

interface DeleteTaskDialogProps {
  projectId: string
  task: Pick<Task, 'id' | 'title'>
  onClose: () => void
  onDeleted?: () => void
}

export default function DeleteTaskDialog({
  projectId,
  task,
  onClose,
  onDeleted,
}: DeleteTaskDialogProps) {
  const [withSubtasks, setWithSubtasks] = useState(false)
  const remove = useDeleteTask(projectId, task.id)

  function confirm() {
    remove.mutate(withSubtasks, {
      onSuccess() {
        onDeleted?.()
        onClose()
      },
      onError(error) {
        if (
          error instanceof ApiError &&
          error.status === 409 &&
          (error.data as { code?: string } | null)?.code === 'SUBTASKS_CONFIRMATION_REQUIRED'
        ) {
          setWithSubtasks(true)
          remove.reset()
        }
      },
    })
  }

  return (
    <AlertDialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !remove.isPending) onClose()
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,25rem)] -translate-1/2 rounded-2xl border border-white/10 bg-[#1a1a1b] p-5 shadow-xl">
          <AlertDialog.Title className="text-base font-semibold">
            {withSubtasks ? 'Excluir também as subtarefas?' : 'Excluir tarefa?'}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-relaxed wrap-anywhere text-zinc-400">
            {withSubtasks
              ? `“${task.title}” e todas as suas subtarefas serão excluídas permanentemente.`
              : `“${task.title}” será excluída permanentemente.`}
          </AlertDialog.Description>
          {remove.isError && (
            <p role="alert" className="mt-3 text-sm text-red-300">
              Não foi possível excluir a tarefa. Tente novamente.
            </p>
          )}
          <div className="mt-5 flex justify-end gap-2 text-sm">
            <AlertDialog.Cancel
              className="rounded-lg px-3 py-2 text-zinc-300 hover:bg-white/5"
              disabled={remove.isPending}
            >
              Cancelar
            </AlertDialog.Cancel>
            <button
              key={String(withSubtasks)}
              type="button"
              onClick={confirm}
              disabled={remove.isPending}
              className="rounded-lg bg-red-600 px-3 py-2 font-medium text-white hover:bg-red-500 disabled:opacity-50"
            >
              {remove.isPending ? 'Excluindo…' : withSubtasks ? 'Excluir tudo' : 'Excluir tarefa'}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

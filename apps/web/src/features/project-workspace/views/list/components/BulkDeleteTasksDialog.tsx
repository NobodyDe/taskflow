import { useState } from 'react'
import { AlertDialog } from 'radix-ui'
import { useBulkDeleteTasks } from '@/features/tasks/api'

interface BulkDeleteTasksDialogProps {
  projectId: string
  taskIds: string[]
  onClose: () => void
  onCompleted: (deletedIds: string[]) => void
}

export default function BulkDeleteTasksDialog({
  projectId,
  taskIds,
  onClose,
  onCompleted,
}: BulkDeleteTasksDialogProps) {
  const [remainingIds, setRemainingIds] = useState<string[]>(taskIds)
  const [withSubtasks, setWithSubtasks] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const remove = useBulkDeleteTasks(projectId)

  function confirm() {
    setErrorMessage(null)
    remove.mutate(
      { taskIds: remainingIds, confirmSubtasks: withSubtasks },
      {
        onSuccess(result) {
          if (result.succeededIds.length > 0) {
            onCompleted(result.succeededIds)
          }
          if (result.failedIds.length === 0) {
            onClose()
            return
          }
          if (result.needsSubtasksConfirmation && !withSubtasks) {
            setRemainingIds(result.failedIds)
            setWithSubtasks(true)
            return
          }
          setRemainingIds(result.failedIds)
          setErrorMessage(
            `Não foi possível excluir ${result.failedIds.length} ${
              result.failedIds.length === 1 ? 'tarefa' : 'tarefas'
            }. Tente novamente.`
          )
        },
        onError() {
          setErrorMessage('Não foi possível excluir as tarefas selecionadas. Tente novamente.')
        },
      }
    )
  }

  const count = remainingIds.length

  return (
    <AlertDialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !remove.isPending) onClose()
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,26rem)] -translate-1/2 rounded-2xl border border-white/10 bg-[#1a1a1b] p-5 shadow-xl">
          <AlertDialog.Title className="text-base font-semibold">
            {withSubtasks
              ? 'Excluir também as subtarefas?'
              : `Excluir ${count} ${count === 1 ? 'tarefa' : 'tarefas'}?`}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-relaxed text-zinc-400">
            {withSubtasks
              ? `${count} ${
                  count === 1 ? 'tarefa selecionada possui' : 'tarefas selecionadas possuem'
                } subtarefas vinculadas. Ao confirmar, elas e todas as suas subtarefas serão excluídas permanentemente.`
              : `As ${count} ${
                  count === 1 ? 'tarefa selecionada será excluída' : 'tarefas selecionadas serão excluídas'
                } permanentemente.`}
          </AlertDialog.Description>
          {errorMessage && (
            <p role="alert" className="mt-3 text-sm text-red-300">
              {errorMessage}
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
              {remove.isPending
                ? 'Excluindo…'
                : withSubtasks
                  ? 'Excluir tudo'
                  : 'Excluir selecionadas'}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

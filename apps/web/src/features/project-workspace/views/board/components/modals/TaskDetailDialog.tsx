import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import type { Task } from '@taskflow/contracts'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useTask } from '@/features/tasks/api'
import TaskEditor from './TaskEditor'

interface TaskDetailDialogProps {
  projectId: string
  taskId: string
  onClose: () => void
  onDelete: (task: Task) => void
}

export default function TaskDetailDialog({
  projectId,
  taskId,
  onClose,
  onDelete,
}: TaskDetailDialogProps) {
  const { data, isPending, isError, error, refetch } = useTask(projectId, taskId)

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[min(94vw,48rem)] -translate-1/2 overflow-auto rounded-2xl border border-white/10 bg-[#1a1a1b] text-foreground shadow-2xl"
        >
          <header className="flex items-center justify-between border-b border-white/8 px-5 py-3">
            <Dialog.Title className="text-sm font-semibold">Detalhes da tarefa</Dialog.Title>
            <Dialog.Close
              aria-label="Fechar"
              className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white"
            >
              <X size={17} />
            </Dialog.Close>
          </header>
          {isPending ? (
            <LoadingSpinner />
          ) : isError ? (
            <ApiErrorState error={error} onRetry={refetch} />
          ) : (
            <TaskEditor task={data} onClose={onClose} onDelete={onDelete} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

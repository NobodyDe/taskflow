import { useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { DragDropProvider, type DragEndEvent } from '@dnd-kit/react'
import { useMoveTask } from '@/features/tasks/api'
import { formatUpdateError } from '@/features/tasks/utils/formatUpdateError'
import { dragPlugins, dragSensors } from '@/lib/dnd/dragConfig'
import { changedFields } from './changedFields'
import type { TaskDragData, TaskDropData } from './useTaskDnd'

interface TaskDragProviderProps {
  projectId?: string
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

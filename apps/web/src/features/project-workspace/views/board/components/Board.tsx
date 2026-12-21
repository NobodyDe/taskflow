import { useMemo, useState } from 'react'
import { Columns3, SearchX } from 'lucide-react'
import type { Task } from '@taskflow/contracts'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useTasks } from '@/features/tasks/api'
import {
  selectProjectTaskFilters,
  useTasksViewFilterStore,
} from '../../store/useTasksViewFilterStore'
import { groupBoardTasks } from '../../utils/applyTaskFilters'
import Column from './Column'
import TaskDetailDialog from './modals/TaskDetailDialog'
import DeleteTaskDialog from './modals/DeleteTaskDialog'

type BoardDialog =
  { kind: 'details'; id: string } | { kind: 'delete'; task: Pick<Task, 'id' | 'title'> }

export default function Board({ projectId }: { projectId: string }) {
  const [dialog, setDialog] = useState<BoardDialog | null>(null)
  const { data, isPending, isError, error, refetch } = useTasks(projectId)
  const filters = useTasksViewFilterStore(selectProjectTaskFilters(projectId))
  const clearFilters = useTasksViewFilterStore((state) => state.clearFilters)
  const setSearch = useTasksViewFilterStore((state) => state.setSearch)
  const columns = useMemo(() => groupBoardTasks(data ?? [], filters), [data, filters])

  if (isPending) return <LoadingSpinner />
  if (isError && !data) return <ApiErrorState error={error} onRetry={refetch} />

  function closeDialog() {
    setDialog(null)
  }

  function requestDelete(task: Task) {
    setDialog({ kind: 'delete', task })
  }

  return (
    <>
      {isError && (
        <div
          role="alert"
          className="flex items-center gap-3 border-b border-border px-6 py-2 text-xs text-amber-300"
        >
          Não foi possível atualizar o quadro.
          <button onClick={() => refetch()} className="underline">
            Tentar novamente
          </button>
        </div>
      )}
      {columns.length ? (
        <div className="flex min-h-0 flex-1 items-start gap-5 overflow-auto p-6">
          {columns.map(({ status, tasks }) => (
            <Column
              key={status}
              status={status}
              tasks={tasks}
              onOpen={(id) => setDialog({ kind: 'details', id })}
              onDelete={requestDelete}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          {data?.length ? (
            <>
              <SearchX aria-hidden className="size-7 text-muted-foreground" />
              <p className="text-sm font-medium">Nenhuma tarefa encontrada</p>
              <button
                className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                onClick={() => {
                  clearFilters(projectId)
                  setSearch(projectId, '')
                }}
              >
                Limpar busca e filtros
              </button>
            </>
          ) : (
            <>
              <Columns3 aria-hidden className="size-7 text-muted-foreground" />
              <p className="text-sm font-medium">Este projeto ainda não tem tarefas</p>
              <p className="text-xs text-muted-foreground">
                As colunas aparecem conforme o status das tarefas.
              </p>
            </>
          )}
        </div>
      )}
      {dialog?.kind === 'details' && (
        <TaskDetailDialog
          projectId={projectId}
          taskId={dialog.id}
          onClose={closeDialog}
          onDelete={requestDelete}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteTaskDialog projectId={projectId} task={dialog.task} onClose={closeDialog} />
      )}
    </>
  )
}

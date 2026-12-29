import { useMemo, useState } from 'react'
import { Columns3, SearchX } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { Task } from '@taskflow/contracts'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useTasks } from '@/features/tasks/api'
import TaskDragProvider from '@/features/tasks/dnd/TaskDragProvider'
import {
  selectProjectTaskFilters,
  useTasksViewFilterStore,
} from '../../store/useTasksViewFilterStore'
import { groupBoardTasks } from '../../utils/applyTaskFilters'
import Column from './Column'
import DeleteTaskDialog from './modals/DeleteTaskDialog'

export default function Board({ projectId }: { projectId: string }) {
  const navigate = useNavigate()
  const [deleteTarget, setDeleteTarget] = useState<Pick<Task, 'id' | 'title'> | null>(null)
  const { data, isPending, isError, error, refetch } = useTasks(projectId)
  const filters = useTasksViewFilterStore(selectProjectTaskFilters(projectId))
  const clearFilters = useTasksViewFilterStore((state) => state.clearFilters)
  const setSearch = useTasksViewFilterStore((state) => state.setSearch)
  const columns = useMemo(() => groupBoardTasks(data ?? [], filters), [data, filters])

  if (isPending) return <LoadingSpinner />
  if (isError && !data) return <ApiErrorState error={error} onRetry={refetch} />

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
        <TaskDragProvider projectId={projectId}>
          <div className="flex min-h-0 flex-1 items-stretch gap-5 overflow-x-auto overflow-y-hidden p-6">
            {columns.map(({ status, tasks }) => (
              <Column
                key={status}
                status={status}
                tasks={tasks}
                onOpen={(id) => navigate(`/projects/${projectId}/tasks/${id}`)}
                onDelete={(task) => setDeleteTarget(task)}
              />
            ))}
          </div>
        </TaskDragProvider>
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
      {deleteTarget && (
        <DeleteTaskDialog
          projectId={projectId}
          task={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </>
  )
}

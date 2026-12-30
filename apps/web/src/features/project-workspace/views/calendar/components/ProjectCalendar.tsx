import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import type { TaskSummary } from '@taskflow/contracts'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useTasks } from '@/features/tasks/api'
import TaskDragProvider from '@/features/tasks/dnd/TaskDragProvider'
import { useProjectWorkspaceContext } from '../../../hooks/useProjectWorkspaceContext'
import {
  selectProjectTaskFilters,
  useTasksViewFilterStore,
} from '../../store/useTasksViewFilterStore'
import {
  formatCalendarTitle,
  getMonthGridDays,
  getWeekDays,
  navigateCalendar,
  type CalendarViewMode,
} from '../utils/calendarDates'
import { groupCalendarTasks } from '../utils/groupTasksByDate'
import CalendarMonthGrid from './CalendarMonthGrid'
import CalendarToolbar from './CalendarToolbar'
import CalendarWeekGrid from './CalendarWeekGrid'

export default function ProjectCalendar({ projectId }: { projectId: string }) {
  const navigate = useNavigate()
  const { openNewTask } = useProjectWorkspaceContext()
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month')
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date())

  const { data, isPending, isError, error, refetch } = useTasks(projectId)
  const filters = useTasksViewFilterStore(selectProjectTaskFilters(projectId))
  const clearFilters = useTasksViewFilterStore((state) => state.clearFilters)
  const setSearch = useTasksViewFilterStore((state) => state.setSearch)

  const { visibleTasks, tasksByDate, undatedTasks } = useMemo(
    () => groupCalendarTasks(data ?? [], filters),
    [data, filters]
  )

  const title = useMemo(
    () => formatCalendarTitle(anchorDate, viewMode),
    [anchorDate, viewMode]
  )

  const monthDays = useMemo(
    () => (viewMode === 'month' ? getMonthGridDays(anchorDate) : []),
    [anchorDate, viewMode]
  )

  const weekDays = useMemo(
    () => (viewMode === 'week' ? getWeekDays(anchorDate) : []),
    [anchorDate, viewMode]
  )

  const hasActiveFilters = filters.search.trim().length > 0 || filters.priorities.length > 0

  function handleOpenTask(task: TaskSummary) {
    navigate(`/projects/${projectId}/tasks/${task.id}`)
  }

  function handleCreateTask(dueDate: string) {
    openNewTask('todo', { dueDate })
  }

  if (isPending) return <LoadingSpinner />
  if (isError && !data) return <ApiErrorState error={error} onRetry={refetch} />

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      {isError && (
        <div
          role="alert"
          className="flex shrink-0 items-center gap-3 border-b border-border px-6 py-2 text-xs text-amber-300"
        >
          Não foi possível atualizar o calendário.
          <button type="button" onClick={() => refetch()} className="underline">
            Tentar novamente
          </button>
        </div>
      )}

      <CalendarToolbar
        title={title}
        viewMode={viewMode}
        undatedTasks={undatedTasks}
        onToday={() => setAnchorDate(new Date())}
        onPrev={() => setAnchorDate((current) => navigateCalendar(current, viewMode, -1))}
        onNext={() => setAnchorDate((current) => navigateCalendar(current, viewMode, 1))}
        onChangeViewMode={setViewMode}
        onOpenTask={handleOpenTask}
      />

      {hasActiveFilters && visibleTasks.length === 0 && (
        <div
          role="status"
          className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-secondary/50 px-6 py-2 text-xs text-muted-foreground"
        >
          <span>Nenhuma tarefa encontrada para os filtros aplicados.</span>
          <button
            type="button"
            onClick={() => {
              clearFilters(projectId)
              setSearch(projectId, '')
            }}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            Limpar filtros
          </button>
        </div>
      )}

      <TaskDragProvider projectId={projectId}>
        {viewMode === 'month' ? (
          <CalendarMonthGrid
            days={monthDays}
            tasksByDate={tasksByDate}
            onOpenTask={handleOpenTask}
            onCreateTask={handleCreateTask}
          />
        ) : (
          <CalendarWeekGrid
            days={weekDays}
            tasksByDate={tasksByDate}
            onOpenTask={handleOpenTask}
            onCreateTask={handleCreateTask}
          />
        )}
      </TaskDragProvider>
    </div>
  )
}

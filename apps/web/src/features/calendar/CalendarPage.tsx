import { useMemo, useState } from 'react'
import { Calendar as CalendarIcon, Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { ProjectWithTaskCounts, TaskSummary } from '@taskflow/contracts'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import CalendarMonthGrid from '@/features/project-workspace/views/calendar/components/CalendarMonthGrid'
import CalendarToolbar from '@/features/project-workspace/views/calendar/components/CalendarToolbar'
import CalendarWeekGrid from '@/features/project-workspace/views/calendar/components/CalendarWeekGrid'
import {
  formatCalendarTitle,
  getMonthGridDays,
  getWeekDays,
  navigateCalendar,
  type CalendarViewMode,
} from '@/features/project-workspace/views/calendar/utils/calendarDates'
import { groupProjectsByDate } from '@/features/project-workspace/views/calendar/utils/groupProjectsByDate'
import { groupCalendarTasks } from '@/features/project-workspace/views/calendar/utils/groupTasksByDate'
import { DEFAULT_TASKS_FILTER_STATE } from '@/features/project-workspace/views/utils/applyTaskFilters'
import { useProjects } from '@/features/projects/api'
import { useCreateProjectModal } from '@/features/projects/store/useCreateProjectModal'
import { useAllTasks } from '@/features/tasks/api'
import CreateTaskModal from '@/features/tasks/components/create/CreateTaskModal'
import TaskDragProvider from '@/features/tasks/dnd/TaskDragProvider'

export default function CalendarPage() {
  const navigate = useNavigate()
  const openCreateProject = useCreateProjectModal((state) => state.open)
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month')
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date())
  const [hiddenProjectIds, setHiddenProjectIds] = useState<ReadonlySet<string>>(() => new Set())
  const [newTaskDueDate, setNewTaskDueDate] = useState<string | null>(null)

  const projectsQuery = useProjects()
  const tasksQuery = useAllTasks()

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data])
  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data])

  const projectsById = useMemo(() => {
    const map = new Map<string, ProjectWithTaskCounts>()
    for (const project of projects) {
      map.set(project.id, project)
    }
    return map
  }, [projects])

  const selectedProjectIds = useMemo(() => {
    const selected = new Set<string>()
    for (const project of projects) {
      if (!hiddenProjectIds.has(project.id)) {
        selected.add(project.id)
      }
    }
    return selected
  }, [projects, hiddenProjectIds])

  const visibleProjects = useMemo(
    () => projects.filter((project) => selectedProjectIds.has(project.id)),
    [projects, selectedProjectIds]
  )

  const visibleTasks = useMemo(
    () => tasks.filter((task) => selectedProjectIds.has(task.project_id)),
    [tasks, selectedProjectIds]
  )

  const projectsByDate = useMemo(() => groupProjectsByDate(visibleProjects), [visibleProjects])

  const { tasksByDate, undatedTasks } = useMemo(
    () => groupCalendarTasks(visibleTasks, DEFAULT_TASKS_FILTER_STATE),
    [visibleTasks]
  )

  const title = useMemo(() => formatCalendarTitle(anchorDate, viewMode), [anchorDate, viewMode])

  const monthDays = useMemo(
    () => (viewMode === 'month' ? getMonthGridDays(anchorDate) : []),
    [anchorDate, viewMode]
  )

  const weekDays = useMemo(
    () => (viewMode === 'week' ? getWeekDays(anchorDate) : []),
    [anchorDate, viewMode]
  )

  function toggleProject(projectId: string) {
    setHiddenProjectIds((current) => {
      const next = new Set(current)
      if (next.has(projectId)) {
        next.delete(projectId)
      } else {
        next.add(projectId)
      }
      return next
    })
  }

  function selectAllProjects() {
    setHiddenProjectIds(new Set())
  }

  function clearAllProjects() {
    setHiddenProjectIds(new Set(projects.map((project) => project.id)))
  }

  function handleOpenTask(task: TaskSummary) {
    navigate(`/projects/${task.project_id}/tasks/${task.id}`)
  }

  function handleOpenProject(projectId: string) {
    navigate(`/projects/${projectId}/overview`)
  }

  function refetchAll() {
    void projectsQuery.refetch()
    void tasksQuery.refetch()
  }

  const isPending = projectsQuery.isPending || tasksQuery.isPending
  const hasFatalError =
    (projectsQuery.isError && !projectsQuery.data) || (tasksQuery.isError && !tasksQuery.data)
  const hasBackgroundError = projectsQuery.isError || tasksQuery.isError

  if (isPending) return <LoadingSpinner />
  if (hasFatalError) {
    return (
      <ApiErrorState
        error={projectsQuery.error ?? tasksQuery.error}
        onRetry={refetchAll}
      />
    )
  }

  if (projects.length === 0) {
    return (
      <section className="flex min-h-0 flex-1 flex-col bg-background">
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-input bg-card text-primary shadow-lg">
            <CalendarIcon className="size-6" strokeWidth={1.8} />
          </div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight text-foreground">
            Nenhum projeto no calendário
          </h2>
          <p className="mb-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Crie seu primeiro projeto para acompanhar datas de início, prazos e tarefas ao longo do
            mês e da semana.
          </p>
          <button
            type="button"
            onClick={openCreateProject}
            className="inline-flex items-center gap-2 rounded-lg border border-input bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-ring hover:bg-accent"
          >
            <Plus className="size-4" aria-hidden />
            Novo projeto
          </button>
        </div>
      </section>
    )
  }

  const defaultCreateProject = visibleProjects[0] ?? projects[0]

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      {hasBackgroundError && (
        <div
          role="alert"
          className="flex shrink-0 items-center gap-3 border-b border-border px-6 py-2 text-xs text-amber-300"
        >
          Não foi possível atualizar o calendário.
          <button type="button" onClick={refetchAll} className="underline">
            Tentar novamente
          </button>
        </div>
      )}

      <CalendarToolbar
        title={title}
        viewMode={viewMode}
        undatedTasks={undatedTasks}
        projectsById={projectsById}
        projectFilter={{
          projects,
          selectedIds: selectedProjectIds,
          onToggleProject: toggleProject,
          onSelectAll: selectAllProjects,
          onClearAll: clearAllProjects,
        }}
        onToday={() => setAnchorDate(new Date())}
        onPrev={() => setAnchorDate((current) => navigateCalendar(current, viewMode, -1))}
        onNext={() => setAnchorDate((current) => navigateCalendar(current, viewMode, 1))}
        onChangeViewMode={setViewMode}
        onOpenTask={handleOpenTask}
      />

      {selectedProjectIds.size === 0 && (
        <div
          role="status"
          className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-secondary/50 px-6 py-2 text-xs text-muted-foreground"
        >
          <span>Nenhum projeto selecionado para exibição no calendário.</span>
          <button
            type="button"
            onClick={selectAllProjects}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
          >
            Selecionar todos
          </button>
        </div>
      )}

      <TaskDragProvider>
        {viewMode === 'month' ? (
          <CalendarMonthGrid
            days={monthDays}
            tasksByDate={tasksByDate}
            projectsByDate={projectsByDate}
            projectsById={projectsById}
            onOpenTask={handleOpenTask}
            onOpenProject={handleOpenProject}
            onCreateTask={(dueDate) => setNewTaskDueDate(dueDate)}
          />
        ) : (
          <CalendarWeekGrid
            days={weekDays}
            tasksByDate={tasksByDate}
            projectsByDate={projectsByDate}
            projectsById={projectsById}
            onOpenTask={handleOpenTask}
            onOpenProject={handleOpenProject}
            onCreateTask={(dueDate) => setNewTaskDueDate(dueDate)}
          />
        )}
      </TaskDragProvider>

      {newTaskDueDate && defaultCreateProject && (
        <CreateTaskModal
          project={defaultCreateProject}
          projects={projects}
          initialStatus="todo"
          initialDueDate={newTaskDueDate}
          onClose={() => setNewTaskDueDate(null)}
          onCreated={() => setNewTaskDueDate(null)}
        />
      )}
    </section>
  )
}

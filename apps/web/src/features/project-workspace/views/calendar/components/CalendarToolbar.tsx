import { CalendarOff, Check, ChevronDown, ChevronLeft, ChevronRight, FolderKanban } from 'lucide-react'
import { Popover } from 'radix-ui'
import type { ProjectWithTaskCounts, TaskSummary } from '@taskflow/contracts'
import ProjectColorBadge from '@/features/projects/components/shared/ProjectColorBadge'
import ProjectStatusIcon from '@/features/projects/components/shared/ProjectStatusIcon'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import type { CalendarViewMode } from '../utils/calendarDates'
import CalendarTaskAvatar from './CalendarTaskAvatar'

export interface CalendarProjectFilter {
  projects: readonly ProjectWithTaskCounts[]
  selectedIds: ReadonlySet<string>
  onToggleProject: (projectId: string) => void
  onSelectAll: () => void
  onClearAll: () => void
}

interface CalendarToolbarProps {
  title: string
  viewMode: CalendarViewMode
  undatedTasks: readonly TaskSummary[]
  projectsById?: ReadonlyMap<string, ProjectWithTaskCounts>
  projectFilter?: CalendarProjectFilter
  onToday: () => void
  onPrev: () => void
  onNext: () => void
  onChangeViewMode: (mode: CalendarViewMode) => void
  onOpenTask: (task: TaskSummary) => void
}

export default function CalendarToolbar({
  title,
  viewMode,
  undatedTasks,
  projectsById,
  projectFilter,
  onToday,
  onPrev,
  onNext,
  onChangeViewMode,
  onOpenTask,
}: CalendarToolbarProps) {
  const prevLabel = viewMode === 'month' ? 'Mês anterior' : 'Semana anterior'
  const nextLabel = viewMode === 'month' ? 'Próximo mês' : 'Próxima semana'

  const totalProjects = projectFilter?.projects.length ?? 0
  const selectedProjectsCount = projectFilter?.selectedIds.size ?? 0
  const allSelected = totalProjects > 0 && selectedProjectsCount === totalProjects

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-6 py-2.5">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToday}
          className="inline-flex h-7 items-center rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-white/15 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Hoje
        </button>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onPrev}
            aria-label={prevLabel}
            title={prevLabel}
            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label={nextLabel}
            title={nextLabel}
            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>

        <h2 className="text-[15px] font-semibold tracking-tight text-foreground">{title}</h2>
      </div>

      <div className="flex items-center gap-2.5">
        {projectFilter && totalProjects > 0 && (
          <Popover.Root>
            <Popover.Trigger asChild>
              <button
                type="button"
                aria-label="Filtrar projetos exibidos no calendário"
                className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  allSelected
                    ? 'border-border bg-card text-muted-foreground hover:border-white/15 hover:bg-hover hover:text-foreground'
                    : 'border-white/15 bg-accent text-foreground hover:bg-hover'
                }`}
              >
                <FolderKanban className="size-3.5" aria-hidden />
                <span>Projetos</span>
                <span className="rounded bg-white/[0.08] px-1.5 py-0.5 text-[10px] leading-none font-semibold text-foreground tabular-nums">
                  {allSelected ? 'Todos' : `${selectedProjectsCount}/${totalProjects}`}
                </span>
                <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="end"
                sideOffset={6}
                className="z-50 w-72 rounded-xl border border-border bg-popover p-2 shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border px-2 py-1.5">
                  <p className="text-xs font-semibold text-foreground">
                    Projetos ({selectedProjectsCount}/{totalProjects})
                  </p>
                  <button
                    type="button"
                    onClick={allSelected ? projectFilter.onClearAll : projectFilter.onSelectAll}
                    className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {allSelected ? 'Limpar' : 'Selecionar todos'}
                  </button>
                </div>
                <div className="mt-1.5 max-h-64 space-y-0.5 overflow-y-auto">
                  {projectFilter.projects.map((project) => {
                    const checked = projectFilter.selectedIds.has(project.id)
                    return (
                      <button
                        key={project.id}
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={checked}
                        onClick={() => projectFilter.onToggleProject(project.id)}
                        className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                      >
                        <span
                          aria-hidden
                          className={`grid size-4 shrink-0 place-items-center rounded border transition-colors ${
                            checked
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-white/20 bg-transparent'
                          }`}
                        >
                          {checked && <Check className="size-3" strokeWidth={3} />}
                        </span>
                        <ProjectColorBadge
                          color={project.color_hex}

                          icon={project.icon}
                          imageUrl={project.image_url}
                          size="xs"
                        />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                          {project.name}
                        </span>
                        <ProjectStatusIcon status={project.status} size={13} />
                      </button>
                    )
                  })}
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        )}

        {undatedTasks.length > 0 && (
          <Popover.Root>
            <Popover.Trigger asChild>
              <button
                type="button"
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-white/15 hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <CalendarOff className="size-3.5" aria-hidden />
                <span>{undatedTasks.length} sem prazo</span>
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="end"
                sideOffset={6}
                className="z-50 w-72 rounded-xl border border-border bg-popover p-2 shadow-2xl"
              >
                <div className="border-b border-border px-2 py-1.5">
                  <p className="text-xs font-semibold text-foreground">
                    Tarefas sem prazo ({undatedTasks.length})
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Abra uma tarefa para definir uma data de entrega.
                  </p>
                </div>
                <div className="mt-1.5 max-h-64 space-y-1 overflow-y-auto">
                  {undatedTasks.map((task) => {
                    const project = projectsById?.get(task.project_id)
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => onOpenTask(task)}
                        className="flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                      >
                        <span className="inline-flex shrink-0 scale-[0.875]">
                          <TaskStatusIcon status={task.status} />
                        </span>
                        <TaskPriorityIcon
                          priority={task.priority}
                          colored={Boolean(task.priority)}
                          className="size-3.5"
                        />
                        <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                          {task.title}
                        </span>
                        {project ? (
                          <ProjectColorBadge
                            color={project.color_hex}

                            icon={project.icon}
                            imageUrl={project.image_url}
                            size="xs"
                            title={project.name}
                          />
                        ) : (
                          <CalendarTaskAvatar assignee={task.assignee} size="sm" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        )}

        <div
          role="group"
          aria-label="Modo de visualização do calendário"
          className="inline-flex items-center rounded-lg border border-border bg-secondary p-0.5"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'month'}
            onClick={() => onChangeViewMode('month')}
            className={`h-7 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
              viewMode === 'month'
                ? 'bg-accent text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Mês
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'week'}
            onClick={() => onChangeViewMode('week')}
            className={`h-7 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
              viewMode === 'week'
                ? 'bg-accent text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Semana
          </button>
        </div>
      </div>
    </div>
  )
}

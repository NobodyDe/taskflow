import type { ProjectWithTaskCounts, TaskSummary } from '@taskflow/contracts'
import ProjectColorBadge from '@/features/projects/components/shared/ProjectColorBadge'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import { useTaskDrag } from '@/features/tasks/dnd/useTaskDnd'
import CalendarTaskAvatar from './CalendarTaskAvatar'

interface CalendarWeekTaskCardProps {
  task: TaskSummary
  project?: Pick<ProjectWithTaskCounts, 'id' | 'name' | 'color_hex' | 'icon' | 'image_url'>
  onOpen: () => void
}

export default function CalendarWeekTaskCard({ task, project, onOpen }: CalendarWeekTaskCardProps) {
  const { ref, handleRef, isDragSource } = useTaskDrag(task)
  const statusColor = TASK_STATUS_CONFIG[task.status].color
  const primaryTag = task.tags[0]

  return (
    <article ref={ref} className="min-w-0">
      <button
        ref={handleRef}
        type="button"
        onClick={onOpen}
        aria-label={project ? `Abrir tarefa ${task.title} (${project.name})` : `Abrir tarefa ${task.title}`}
        className={`flex w-full min-w-0 flex-col gap-3 rounded-lg border border-white/[0.08] bg-task-card p-3 text-left transition-colors hover:border-white/15 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          isDragSource ? 'opacity-50 shadow-xl' : ''
        } ${task.status === 'done' ? 'opacity-65' : ''}`}
      >
        <span className="flex w-full min-w-0 items-start gap-2">
          <span
            aria-hidden
            className="mt-1.5 size-2 shrink-0 rounded-full"
            style={{ backgroundColor: statusColor }}
          />
          <span className="line-clamp-2 min-w-0 flex-1 text-xs leading-snug font-medium text-foreground wrap-anywhere">
            {task.title}
          </span>
        </span>

        <span className="flex w-full min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 scale-[0.875]" title={TASK_STATUS_CONFIG[task.status].label}>
            <TaskStatusIcon status={task.status} />
          </span>
          <TaskPriorityIcon
            priority={task.priority}
            colored={Boolean(task.priority)}
            className="size-3.5"
          />
          {primaryTag && (
            <span className="min-w-0 truncate text-[11px] text-muted-foreground">
              {primaryTag.name}
            </span>
          )}
          <span className="ml-auto shrink-0">
            {project ? (
              <ProjectColorBadge
                color={project.color_hex}

                icon={project.icon}
                imageUrl={project.image_url}
                size="xs"
                title={project.name}
              />
            ) : (
              <CalendarTaskAvatar assignee={task.assignee} size="md" />
            )}
          </span>
        </span>
      </button>
    </article>
  )
}

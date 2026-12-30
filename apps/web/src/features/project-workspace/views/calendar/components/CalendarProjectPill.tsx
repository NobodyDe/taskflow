import { CalendarCheck2, CalendarChevronsRight } from 'lucide-react'
import ProjectColorBadge from '@/features/projects/components/shared/ProjectColorBadge'
import ProjectStatusIcon from '@/features/projects/components/shared/ProjectStatusIcon'
import { PROJECT_STATUS } from '@/features/projects/constants/projectStatus'
import { isProjectClosed } from '@/features/projects/utils/isProjectClosed'
import type { ProjectCalendarEvent } from '../utils/groupProjectsByDate'

interface CalendarProjectPillProps {
  event: ProjectCalendarEvent
  onOpen: () => void
  variant?: 'month' | 'week'
}

export default function CalendarProjectPill({
  event,
  onOpen,
  variant = 'month',
}: CalendarProjectPillProps) {
  const { project, kind } = event
  const isStart = kind === 'start'
  const kindLabel = isStart ? 'Início do projeto' : 'Conclusão do projeto'
  const statusLabel = PROJECT_STATUS[project.status].label
  const closed = isProjectClosed(project.status)

  const DateKindIcon = isStart ? CalendarChevronsRight : CalendarCheck2
  const dateKindColor = isStart ? 'text-emerald-400' : 'text-amber-400'

  if (variant === 'week') {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${kindLabel}: ${project.name}`}
        title={`${kindLabel} · ${project.name} (${statusLabel})`}
        className={`flex w-full min-w-0 flex-col gap-2 rounded-lg border border-white/[0.08] bg-task-card p-2.5 text-left transition-colors hover:border-white/15 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          closed ? 'opacity-65' : ''
        }`}
      >
        <span className="flex w-full min-w-0 items-center gap-1.5">
          <ProjectStatusIcon status={project.status} size={14} />
          <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
            {project.name}
          </span>
          <ProjectColorBadge
            color={project.color_hex}

            icon={project.icon}
            imageUrl={project.image_url}
            size="xs"
            title={project.name}
          />
          <DateKindIcon className={`size-3.5 shrink-0 ${dateKindColor}`} aria-hidden />
        </span>
        <span className={`text-[11px] font-medium ${dateKindColor}`}>{kindLabel}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${kindLabel}: ${project.name}`}
      title={`${kindLabel} · ${project.name} (${statusLabel})`}
      className={`flex w-full min-w-0 items-center gap-1.5 rounded-md border border-white/[0.08] bg-task-card px-2 py-1 text-left transition-colors hover:border-white/15 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
        closed ? 'opacity-65' : ''
      }`}
    >
      <ProjectStatusIcon status={project.status} size={14} />
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
        {project.name}
      </span>
      <ProjectColorBadge
        color={project.color_hex}

        icon={project.icon}
        imageUrl={project.image_url}
        size="xs"
        title={project.name}
      />
      <DateKindIcon className={`size-3.5 shrink-0 ${dateKindColor}`} aria-hidden />
    </button>
  )
}

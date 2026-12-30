import { useState } from 'react'
import { Link } from 'react-router'
import { CircleCheck, History } from 'lucide-react'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import { formatRelativeTime } from '@/lib/date/formatRelativeTime'
import { parseApiDate } from '@/lib/date/parseApiDate'
import ProjectActionsMenu from '../shared/ProjectActionsMenu'
import ProjectColorBadge from '../shared/ProjectColorBadge'
import ProjectDueDate from '../shared/ProjectDueDate'
import ProjectEditForm from '../shared/ProjectEditForm'
import ProjectProgress from '../shared/ProjectProgress'
import ProjectStatusBadge from '../shared/ProjectStatusBadge'
import ProjectCardTags from './ProjectCardTags'

export default function ProjectCard({ project }: { project: ProjectWithTaskCounts }) {
  const [isEditing, setIsEditing] = useState(false)
  const updatedAt = parseApiDate(project.updated_at)

  return (
    <article className="group relative flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-line has-[a:focus-visible]:border-ring">
      <header className="flex items-center gap-3">
        <ProjectColorBadge
          color={project.color_hex}
          icon={project.icon}
          imageUrl={project.image_url}
        />
        <h3 className="min-w-0 flex-1 truncate text-[15px] font-semibold text-foreground">
          {isEditing ? (
            project.name
          ) : (
            <Link
              to={`/projects/${project.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-xl"
            >
              {project.name}
            </Link>
          )}
        </h3>
        <ProjectStatusBadge status={project.status} />
      </header>

      <div className="mt-3 mb-5">
        {isEditing ? (
          <div className="relative z-10">
            <ProjectEditForm project={project} onClose={() => setIsEditing(false)} />
          </div>
        ) : (
          <p className="line-clamp-2 min-h-[2lh] text-[13px] leading-relaxed text-muted-foreground">
            {project.description || 'Sem descrição ainda.'}
          </p>
        )}
      </div>

      <ProjectCardTags tags={project.tags} />

      <ProjectProgress
        className="mt-auto"
        tasksDone={project.tasks_done}
        tasksTotal={project.tasks_total}
        color={project.color_hex}
      />

      <footer className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground tabular-nums">
        <span className="inline-flex items-center gap-1.5" title="Tarefas concluídas">
          <CircleCheck className="size-3.5" aria-hidden />
          {project.tasks_total > 0 ? `${project.tasks_done}/${project.tasks_total}` : 'Sem tarefas'}
        </span>
        <ProjectDueDate dueAt={project.due_at} status={project.status} />
        <span className="inline-flex items-center gap-1.5" title="Última atualização">
          <History className="size-3.5" aria-hidden />
          <time dateTime={updatedAt.toISOString()}>{formatRelativeTime(updatedAt)}</time>
        </span>
        <span className="ml-auto">
          <ProjectActionsMenu projectName={project.name} onRename={() => setIsEditing(true)} />
        </span>
      </footer>
    </article>
  )
}

import { useState } from 'react'
import { Link } from 'react-router'
import { CircleCheck } from 'lucide-react'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import ProjectActionsMenu from '../shared/ProjectActionsMenu'
import ProjectColorBadge from '../shared/ProjectColorBadge'
import ProjectDueDate from '../shared/ProjectDueDate'
import ProjectEditForm from '../shared/ProjectEditForm'
import ProjectProgress from '../shared/ProjectProgress'
import ProjectStatusBadge from '../shared/ProjectStatusBadge'

function ProjectListRow({ project }: { project: ProjectWithTaskCounts }) {
  const [isEditing, setIsEditing] = useState(false)

  return (
    <li className="group relative flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-hover/60 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <ProjectColorBadge
          color={project.color_hex}
          icon={project.icon}
          imageUrl={project.image_url}
        />

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <ProjectEditForm project={project} onClose={() => setIsEditing(false)} compact />
          ) : (
            <>
              <h3 className="truncate text-sm font-semibold text-foreground">
                <Link
                  to={`/projects/${project.id}`}
                  className="outline-none after:absolute after:inset-0 focus-visible:underline"
                >
                  {project.name}
                </Link>
              </h3>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {project.description || 'Sem descrição ainda.'}
              </p>
            </>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-4 md:flex-nowrap md:gap-5">
        <div className="flex w-28 justify-start md:justify-end">
          <ProjectStatusBadge status={project.status} />
        </div>

        <ProjectProgress
          tasksDone={project.tasks_done}
          tasksTotal={project.tasks_total}
          color={project.color_hex}
          showEmptyPercent
          className="w-32"
        />

        <span
          className="inline-flex w-14 items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
          title="Tarefas concluídas"
        >
          <CircleCheck className="size-3.5 shrink-0" aria-hidden />
          {project.tasks_done}/{project.tasks_total}
        </span>

        <div className="w-24 text-left text-xs text-muted-foreground md:text-right">
          <ProjectDueDate
            dueAt={project.due_at}
            status={project.status}
            showIcon={false}
            showHint={false}
          />
        </div>

        <ProjectActionsMenu projectName={project.name} onRename={() => setIsEditing(true)} />
      </div>
    </li>
  )
}

export default function ProjectsListView({ projects }: { projects: ProjectWithTaskCounts[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {projects.map((project) => (
        <ProjectListRow key={project.id} project={project} />
      ))}
    </ul>
  )
}

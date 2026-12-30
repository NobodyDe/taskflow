import { useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatRelativeTime } from '@/lib/date/formatRelativeTime'
import { formatShortDate } from '@/lib/date/formatShortDate'
import { parseApiDate } from '@/lib/date/parseApiDate'
import ProjectActionsMenu from '../shared/ProjectActionsMenu'
import ProjectColorBadge from '../shared/ProjectColorBadge'
import ProjectDueDate from '../shared/ProjectDueDate'
import ProjectEditForm from '../shared/ProjectEditForm'
import ProjectProgress from '../shared/ProjectProgress'
import ProjectStatusBadge from '../shared/ProjectStatusBadge'

function ProjectTableRow({ project }: { project: ProjectWithTaskCounts }) {
  const [isEditing, setIsEditing] = useState(false)
  const navigate = useNavigate()
  const createdAt = parseApiDate(project.created_at)
  const updatedAt = parseApiDate(project.updated_at)

  function handleRowClick(event: MouseEvent<HTMLTableRowElement>) {
    if (isEditing) return
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    const target = event.target as HTMLElement | null
    if (target?.closest('a, button, input, textarea, form, [role="menu"], [role="menuitem"]')) {
      return
    }

    if (window.getSelection()?.toString()) {
      return
    }

    navigate(`/projects/${project.id}`)
  }

  return (
    <TableRow onClick={handleRowClick} className={isEditing ? 'group' : 'group cursor-pointer'}>
      <TableCell className="min-w-56">
        <div className="flex items-center gap-3">
          <ProjectColorBadge
            color={project.color_hex}
            icon={project.icon}
            imageUrl={project.image_url}
            size="sm"
          />
          {isEditing ? (
            <div onClick={(event) => event.stopPropagation()}>
              <ProjectEditForm project={project} onClose={() => setIsEditing(false)} compact />
            </div>
          ) : (
            <Link
              to={`/projects/${project.id}`}
              className="max-w-64 truncate text-sm font-semibold text-foreground transition-colors hover:underline focus-visible:underline focus-visible:outline-none"
            >
              {project.name}
            </Link>
          )}
        </div>
      </TableCell>

      <TableCell>
        <ProjectStatusBadge status={project.status} />
      </TableCell>

      <TableCell>
        <ProjectProgress
          tasksDone={project.tasks_done}
          tasksTotal={project.tasks_total}
          color={project.color_hex}
          showEmptyPercent
          className="w-36"
        />
      </TableCell>

      <TableCell className="text-xs font-medium text-foreground tabular-nums">
        {project.tasks_done}/{project.tasks_total}
      </TableCell>

      <TableCell className="text-xs text-muted-foreground tabular-nums">
        <time dateTime={createdAt.toISOString()}>{formatShortDate(createdAt)}</time>
      </TableCell>

      <TableCell className="text-xs text-muted-foreground">
        <ProjectDueDate
          dueAt={project.due_at}
          status={project.status}
          showIcon={false}
          showHint={false}
        />
      </TableCell>

      <TableCell className="text-xs text-muted-foreground tabular-nums">
        <time dateTime={updatedAt.toISOString()}>{formatRelativeTime(updatedAt)}</time>
      </TableCell>

      <TableCell className="w-10 text-right" onClick={(event) => event.stopPropagation()}>
        <ProjectActionsMenu projectName={project.name} onRename={() => setIsEditing(true)} />
      </TableCell>
    </TableRow>
  )
}

export default function ProjectsTableView({ projects }: { projects: ProjectWithTaskCounts[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Projeto</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Progresso</TableHead>
            <TableHead>Tarefas</TableHead>
            <TableHead>Início</TableHead>
            <TableHead>Prazo</TableHead>
            <TableHead>Última atividade</TableHead>
            <TableHead className="w-10">
              <span className="sr-only">Ações</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((project) => (
            <ProjectTableRow key={project.id} project={project} />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

import { Suspense, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { Link, Navigate, Outlet, useMatches, useParams } from 'react-router'
import type { Project, ProjectWithTaskCounts, TaskStatus } from '@taskflow/contracts'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useProjects } from '@/features/projects/api'
import CreateTaskModal from '@/features/tasks/components/create/CreateTaskModal'
import ProjectWorkspaceHeader from './components/header/ProjectWorkspaceHeader'
import type {
  OpenNewTaskOptions,
  ProjectWorkspaceContextValue,
} from './hooks/useProjectWorkspaceContext'
import TasksToolbar from './views/components/TasksToolbar'

function hasRouteHandleFlag(handle: unknown, flag: string): boolean {
  return (
    typeof handle === 'object' &&
    handle !== null &&
    flag in handle &&
    (handle as Record<string, unknown>)[flag] === true
  )
}

export default function ProjectWorkspaceLayout() {
  const { projectId } = useParams<{ projectId: string }>()
  const { data: projects, isPending, isError, error, refetch } = useProjects()

  if (!projectId) {
    return <Navigate to="/projects" replace />
  }

  if (isPending) {
    return <LoadingSpinner />
  }

  if (isError && !projects) {
    return <ApiErrorState error={error} onRetry={refetch} />
  }

  const project = projects?.find((item) => item.id === projectId)

  if (!project) {
    return <Navigate to="/projects" replace />
  }

  return <ProjectWorkspace key={project.id} project={project} projects={projects} />
}

interface ProjectWorkspaceProps {
  project: ProjectWithTaskCounts
  projects: Project[]
}

function ProjectWorkspace({ project, projects }: ProjectWorkspaceProps) {
  const matches = useMatches()
  const [newTaskConfig, setNewTaskConfig] = useState<{
    status: TaskStatus
    dueDate: string | null
  } | null>(null)
  const [destination, setDestination] = useState<Project | null>(null)
  const showTasksToolbar = matches.some((match) =>
    hasRouteHandleFlag(match.handle, 'showTasksToolbar')
  )
  const showGroupControl = matches.some((match) =>
    hasRouteHandleFlag(match.handle, 'showGroupControl')
  )

  function openNewTask(status: TaskStatus, options?: OpenNewTaskOptions) {
    setDestination(null)
    setNewTaskConfig({ status, dueDate: options?.dueDate ?? null })
  }
  const contextValue: ProjectWorkspaceContextValue = { project, openNewTask }

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <ProjectWorkspaceHeader project={project} />
      {showTasksToolbar && (
        <TasksToolbar
          projectId={project.id}
          showGroupControl={showGroupControl}
          onNewTask={() => openNewTask('todo')}
        />
      )}
      {showTasksToolbar && newTaskConfig && (
        <CreateTaskModal
          project={project}
          projects={projects}
          initialStatus={newTaskConfig.status}
          initialDueDate={newTaskConfig.dueDate}
          onClose={() => setNewTaskConfig(null)}
          onCreated={(target) => {
            setNewTaskConfig(null)
            if (target.id !== project.id) setDestination(target)
          }}
        />
      )}
      {destination && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-white/10 bg-[#212123] py-3 pr-3 pl-4 text-sm shadow-xl"
        >
          <CheckCircle2 className="size-4 shrink-0 text-emerald-400" aria-hidden />
          <span className="min-w-0 wrap-anywhere">
            Tarefa criada em{' '}
            <Link
              to={`/projects/${destination.id}/board`}
              onClick={() => setDestination(null)}
              className="font-medium text-indigo-300 underline underline-offset-2"
            >
              {destination.name}
            </Link>
          </span>
          <button
            type="button"
            aria-label="Fechar confirmação"
            onClick={() => setDestination(null)}
            className="p-1 text-zinc-400 hover:text-white"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <Suspense fallback={<LoadingSpinner />}>
          <Outlet context={contextValue} />
        </Suspense>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { ArrowLeft, PanelRightOpen } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import type { Project, ProjectMember, TaskDetails, UpdateTaskInput } from '@taskflow/contracts'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useProjects } from '@/features/projects/api'
import DeleteTaskDialog from '@/features/project-workspace/views/board/components/modals/DeleteTaskDialog'
import { useProjectMembers, useTask, useUpdateTask } from '@/features/tasks/api'
import { ApiError } from '@/lib/api-client'
import TaskDetailContent from './components/detail/TaskDetailContent'
import TaskDetailSidebar from './components/detail/TaskDetailSidebar'

function formatUpdateError(error: unknown) {
  if (error instanceof ApiError) {
    const body = error.data as { message?: string; blockers?: { title: string }[] } | null
    if (body?.blockers?.length) {
      return `Conclua primeiro as tarefas bloqueadoras — ${body.blockers.map((b) => b.title).join(', ')}.`
    }
    if (typeof body?.message === 'string') return body.message
  }
  return 'Não foi possível salvar as alterações. Tente novamente.'
}

interface TaskDetailWorkspaceProps {
  task: TaskDetails
  project?: Project
  members: ProjectMember[]
  membersLoading: boolean
  membersError: boolean
  onRetryMembers: () => void
  sidebarOpen: boolean
  onToggleSidebar: () => void
}

function TaskDetailWorkspace({
  task,
  project,
  members,
  membersLoading,
  membersError,
  onRetryMembers,
  sidebarOpen,
  onToggleSidebar,
}: TaskDetailWorkspaceProps) {
  const navigate = useNavigate()
  const update = useUpdateTask(task)
  const [deleteOpen, setDeleteOpen] = useState(false)

  function handleUpdate(changes: UpdateTaskInput) {
    update.mutate(changes)
  }

  return (
    <>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto bg-background lg:flex-row lg:overflow-hidden">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-expanded={false}
            aria-controls="task-detail-sidebar"
            aria-label="Mostrar propriedades"
            title="Mostrar propriedades"
            className="absolute top-5 right-6 z-10 grid size-8 place-items-center rounded-full border border-white/[0.08] bg-white/[0.02] text-zinc-400 transition-colors hover:border-white/15 hover:bg-white/[0.06] hover:text-zinc-100"
          >
            <PanelRightOpen className="size-3.5" aria-hidden />
          </button>
        )}
        <TaskDetailContent
          task={task}
          members={members}
          isSaving={update.isPending}
          errorMessage={update.isError ? formatUpdateError(update.error) : null}
          onUpdate={handleUpdate}
        />
        {sidebarOpen && (
          <TaskDetailSidebar
            task={task}
            project={project}
            members={members}
            membersLoading={membersLoading}
            membersError={membersError}
            onRetryMembers={onRetryMembers}
            isSaving={update.isPending}
            onUpdate={handleUpdate}
            onDelete={() => setDeleteOpen(true)}
            onCloseSidebar={onToggleSidebar}
          />
        )}
      </div>

      {deleteOpen && (
        <DeleteTaskDialog
          projectId={task.project_id}
          task={{ id: task.id, title: task.title }}
          onClose={() => setDeleteOpen(false)}
          onDeleted={() => navigate(`/projects/${task.project_id}/board`, { replace: true })}
        />
      )}
    </>
  )
}

export default function TaskDetailPage() {
  const { projectId, taskId } = useParams<{ projectId: string; taskId: string }>()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const taskQuery = useTask(projectId ?? '', taskId ?? '', Boolean(projectId && taskId))
  const projectsQuery = useProjects()
  const membersQuery = useProjectMembers(projectId ?? '')

  if (!projectId || !taskId) {
    return <Navigate to="/projects" replace />
  }

  if (taskQuery.isPending) {
    return (
      <div className="flex flex-1 items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    )
  }

  const isNotFound = taskQuery.error instanceof ApiError && taskQuery.error.status === 404

  // Se só a atualização em segundo plano falhar, a tarefa continua na tela com o texto não salvo.
  if (taskQuery.isLoadingError || isNotFound) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-background p-6">
        {isNotFound ? (
          <div className="text-center">
            <p className="text-base font-semibold text-zinc-100">Tarefa não encontrada</p>
            <p className="mt-1 text-sm text-zinc-400">
              Ela pode ter sido excluída ou você não tem acesso a este projeto.
            </p>
          </div>
        ) : (
          <ApiErrorState error={taskQuery.error} onRetry={taskQuery.refetch} />
        )}
        <Link
          to={`/projects/${projectId}/board`}
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/5"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          Voltar para o quadro
        </Link>
      </div>
    )
  }

  const project = projectsQuery.data?.find((item) => item.id === projectId)

  return (
    <TaskDetailWorkspace
      key={taskQuery.data.id}
      task={taskQuery.data}
      project={project}
      members={membersQuery.data ?? []}
      membersLoading={membersQuery.isPending}
      membersError={membersQuery.isError}
      onRetryMembers={membersQuery.refetch}
      sidebarOpen={sidebarOpen}
      onToggleSidebar={() => setSidebarOpen((open) => !open)}
    />
  )
}

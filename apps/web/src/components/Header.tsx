import { Bell, Search } from 'lucide-react'
import { Link, useMatches, useParams } from 'react-router'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { teamMembers } from '@/constants/teamMembers'
import { useProjects } from '@/features/projects/api'
import { useTask } from '@/features/tasks/api'

export interface RouteBreadcrumbHandle {
  label: string
  path?: string
}

function isRouteBreadcrumbHandle(handle: unknown): handle is RouteBreadcrumbHandle {
  return (
    typeof handle === 'object' &&
    handle !== null &&
    'label' in handle &&
    typeof (handle as RouteBreadcrumbHandle).label === 'string'
  )
}

export default function Header() {
  const matches = useMatches()
  const { projectId, taskId } = useParams<{ projectId?: string; taskId?: string }>()
  const { data: projects, isLoading: isLoadingProjects } = useProjects()
  const { data: selectedTask, isLoading: isLoadingTask } = useTask(
    projectId ?? '',
    taskId ?? '',
    Boolean(projectId && taskId)
  )

  const activeRouteHandle = [...matches]
    .reverse()
    .map((match) => match.handle)
    .find(isRouteBreadcrumbHandle)

  const pageLabel = activeRouteHandle?.label
  const pagePath = activeRouteHandle?.path
  const selectedProject = projectId
    ? projects?.find((project) => project.id === projectId)
    : undefined

  return (
    <header className="flex h-[3.4375rem] shrink-0 items-center justify-between gap-4 border-b border-border px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="text-muted-foreground hover:bg-sidebar-accent hover:text-foreground" />

        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap text-xs">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/overview">Taskflow</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            {pageLabel && (
              <>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem className="min-w-0">
                  {projectId && pagePath ? (
                    <BreadcrumbLink asChild>
                      <Link to={pagePath}>{pageLabel}</Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="truncate font-medium">{pageLabel}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </>
            )}

            {projectId && (
              <>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem className="min-w-0">
                  {taskId ? (
                    <BreadcrumbLink asChild>
                      <Link
                        to={`/projects/${projectId}/board`}
                        className="max-w-40 truncate sm:max-w-56"
                      >
                        {selectedProject?.name ?? (isLoadingProjects ? 'Carregando...' : 'Projeto')}
                      </Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="max-w-48 truncate font-medium sm:max-w-64">
                      {selectedProject?.name ?? (isLoadingProjects ? 'Carregando...' : 'Projeto')}
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </>
            )}

            {projectId && taskId && (
              <>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="max-w-48 truncate font-medium sm:max-w-72">
                    {selectedTask?.title ?? (isLoadingTask ? 'Carregando...' : 'Tarefa')}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="relative">
          <Search
            size={13}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-subtle"
          />
          <input
            type="search"
            aria-label="Buscar"
            placeholder="Buscar"
            className="h-8 w-44 rounded-lg border border-border bg-secondary pr-3 pl-8 text-xs text-foreground placeholder:text-subtle transition-all focus:w-56 focus:border-ring focus:outline-none"
          />
        </div>

        <button
          type="button"
          aria-label="Notificações"
          title="Notificações"
          className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary text-muted-foreground transition-colors hover:border-ring hover:bg-accent hover:text-foreground"
        >
          <Bell size={14} />
        </button>

        <div className="hidden items-center -space-x-2 sm:flex">
          {teamMembers.map((member) => (
            <div
              key={member.initials}
              title={member.name}
              className="flex size-7 items-center justify-center rounded-full border-2 border-background text-[10px] font-semibold text-foreground"
              style={{ backgroundColor: member.color }}
            >
              {member.initials}
            </div>
          ))}
          <div className="flex size-7 items-center justify-center rounded-full border-2 border-background bg-border text-[10px] text-muted-foreground">
            +1
          </div>
        </div>
      </div>
    </header>
  )
}

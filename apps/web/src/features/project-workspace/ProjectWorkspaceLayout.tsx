import { Suspense } from 'react'
import { Navigate, Outlet, useParams } from 'react-router'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useProjects } from '@/features/projects/api'
import ProjectWorkspaceHeader from './components/header/ProjectWorkspaceHeader'
import type { ProjectWorkspaceContextValue } from './hooks/useProjectWorkspaceContext'

export default function ProjectWorkspaceLayout() {
  const { projectId } = useParams<{ projectId: string }>()
  const { data: projects, isPending, isError, error, refetch } = useProjects()

  if (!projectId) {
    return <Navigate to="/projects" replace />
  }

  if (isPending) {
    return <LoadingSpinner />
  }

  if (isError) {
    return <ApiErrorState error={error} onRetry={refetch} />
  }

  const project = projects?.find((item) => item.id === projectId)

  if (!project) {
    return <Navigate to="/projects" replace />
  }

  const contextValue: ProjectWorkspaceContextValue = { project }

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <ProjectWorkspaceHeader project={project} />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <Suspense fallback={<LoadingSpinner />}>
          <Outlet context={contextValue} />
        </Suspense>
      </div>
    </section>
  )
}

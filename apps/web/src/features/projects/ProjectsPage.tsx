import ProjectsList from './components/ProjectsList'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useProjects } from '@/features/projects/api'
import { useCreateProjectModal } from '@/features/projects/store/useCreateProjectModal'
import EmptyProjects from './components/EmptyProjects'

export default function ProjectsPage() {
  const { data: projects, isPending, isError, error, refetch } = useProjects()
  const openCreateProject = useCreateProjectModal((state) => state.open)

  if (isPending) {
    return <LoadingSpinner />
  }

  if (isError) {
    return <ApiErrorState error={error} onRetry={refetch} />
  }

  if (!projects || projects.length === 0) {
    return <EmptyProjects onCreateProject={openCreateProject} />
  }

  return <ProjectsList projects={projects} />
}

import ProjectsList from './components/ProjectsList'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useProjects } from '@/features/projects/api/get-projects'
import EmptyProjects from './components/EmptyProjects'

export default function ProjectsPage() {
  const { data: projects, isPending, isError, error, refetch } = useProjects()

  if (isPending) {
    return <LoadingSpinner />
  }

  if (isError) {
    return <ApiErrorState error={error} onRetry={refetch} />
  }

  if (!projects || projects.length === 0) {
    return <EmptyProjects />
  }

  return <ProjectsList projects={projects} />
}

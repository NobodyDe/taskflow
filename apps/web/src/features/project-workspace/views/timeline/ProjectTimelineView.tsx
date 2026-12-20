import { GanttChart } from 'lucide-react'
import ProjectViewPlaceholder from '../../components/ProjectViewPlaceholder'
import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'

export default function ProjectTimelineView() {
  const { project } = useProjectWorkspaceContext()

  return (
    <ProjectViewPlaceholder
      icon={GanttChart}
      projectName={project.name}
      title="Timeline do projeto"
      description="Em breve você poderá acompanhar cronogramas, dependências e duração de cada entrega."
    />
  )
}

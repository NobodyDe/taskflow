import { LayoutGrid } from 'lucide-react'
import ProjectViewPlaceholder from '../../components/ProjectViewPlaceholder'
import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'

export default function ProjectOverviewView() {
  const { project } = useProjectWorkspaceContext()

  return (
    <ProjectViewPlaceholder
      icon={LayoutGrid}
      projectName={project.name}
      title="Visão geral do projeto"
      description="Em breve você poderá acompanhar progresso, metas, responsáveis e resumo de entregas deste projeto."
    />
  )
}

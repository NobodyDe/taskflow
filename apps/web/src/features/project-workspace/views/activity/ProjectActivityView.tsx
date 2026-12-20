import { Activity } from 'lucide-react'
import ProjectViewPlaceholder from '../../components/ProjectViewPlaceholder'
import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'

export default function ProjectActivityView() {
  const { project } = useProjectWorkspaceContext()

  return (
    <ProjectViewPlaceholder
      icon={Activity}
      projectName={project.name}
      title="Atividades do projeto"
      description="Em breve você poderá acompanhar o histórico de atualizações, comentários e mudanças de status."
    />
  )
}

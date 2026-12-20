import { List } from 'lucide-react'
import ProjectViewPlaceholder from '../../components/ProjectViewPlaceholder'
import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'

export default function ProjectListView() {
  const { project } = useProjectWorkspaceContext()

  return (
    <ProjectViewPlaceholder
      icon={List}
      projectName={project.name}
      title="Visualização em lista"
      description="Em breve você poderá visualizar e organizar todas as tarefas deste projeto em uma lista estruturada."
    />
  )
}

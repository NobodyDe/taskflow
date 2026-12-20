import { Table2 } from 'lucide-react'
import ProjectViewPlaceholder from '../../components/ProjectViewPlaceholder'
import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'

export default function ProjectTableView() {
  const { project } = useProjectWorkspaceContext()

  return (
    <ProjectViewPlaceholder
      icon={Table2}
      projectName={project.name}
      title="Visualização em tabela"
      description="Em breve você poderá consultar tarefas, prioridades, responsáveis e prazos em formato tabular."
    />
  )
}

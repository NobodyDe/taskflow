import { Paperclip } from 'lucide-react'
import ProjectViewPlaceholder from '../../components/ProjectViewPlaceholder'
import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'

export default function ProjectFilesView() {
  const { project } = useProjectWorkspaceContext()

  return (
    <ProjectViewPlaceholder
      icon={Paperclip}
      projectName={project.name}
      title="Arquivos do projeto"
      description="Em breve você poderá centralizar anexos, documentos e referências compartilhadas pela equipe."
    />
  )
}

import { Calendar } from 'lucide-react'
import ProjectViewPlaceholder from '../../components/ProjectViewPlaceholder'
import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'

export default function ProjectCalendarView() {
  const { project } = useProjectWorkspaceContext()

  return (
    <ProjectViewPlaceholder
      icon={Calendar}
      projectName={project.name}
      title="Calendário do projeto"
      description="Em breve você poderá visualizar prazos, marcos e tarefas distribuídas no calendário."
    />
  )
}

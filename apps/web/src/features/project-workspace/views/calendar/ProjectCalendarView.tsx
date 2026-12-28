import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'
import ProjectCalendar from './components/ProjectCalendar'

export default function ProjectCalendarView() {
  const { project } = useProjectWorkspaceContext()
  return <ProjectCalendar key={project.id} projectId={project.id} />
}

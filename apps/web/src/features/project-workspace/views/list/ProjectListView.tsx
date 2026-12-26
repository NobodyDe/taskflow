import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'
import TaskList from './components/TaskList'

export default function ProjectListView() {
  const { project } = useProjectWorkspaceContext()
  return <TaskList key={project.id} projectId={project.id} />
}

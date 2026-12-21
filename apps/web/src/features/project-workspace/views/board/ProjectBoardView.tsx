import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'
import Board from './components/Board'

export default function ProjectBoardView() {
  const { project } = useProjectWorkspaceContext()
  return <Board key={project.id} projectId={project.id} />
}

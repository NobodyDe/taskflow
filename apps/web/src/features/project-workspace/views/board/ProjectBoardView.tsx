import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'
import Board from './components/Board'

export default function ProjectBoardView() {
  const { project } = useProjectWorkspaceContext()
  return <Board projectId={project.id} />
}

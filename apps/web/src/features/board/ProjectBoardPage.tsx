import { Navigate, useParams } from 'react-router'
import Board from '@/features/board/components/Board'

export default function ProjectBoardPage() {
  const { projectId } = useParams()
  if (!projectId) {
    return <Navigate to="/projects" replace />
  }

  return <Board projectId={projectId} />
}

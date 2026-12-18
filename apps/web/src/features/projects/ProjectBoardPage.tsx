import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router'
import Board from '@/components/kanban/Board'
import { useBoardStore } from '@/stores/useBoardStore'

export default function ProjectBoardPage() {
  const { projectId } = useParams()
  const setSelectedProject = useBoardStore((state) => state.setSelectedProject)

  useEffect(() => {
    setSelectedProject(projectId ?? null)
    return () => setSelectedProject(null)
  }, [projectId, setSelectedProject])

  if (!projectId) {
    return <Navigate to="/projects" replace />
  }

  return <Board />
}

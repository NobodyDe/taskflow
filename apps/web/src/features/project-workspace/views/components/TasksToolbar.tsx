import { Plus } from 'lucide-react'
import TasksFilterMenu from './TasksFilterMenu'
import TasksGroupCollapseButtons from './TasksGroupCollapseButtons'
import TasksGroupMenu from './TasksGroupMenu'
import TasksSearchInput from './TasksSearchInput'
import TasksSortMenu from './TasksSortMenu'

interface TasksToolbarProps {
  projectId: string
  showGroupControl?: boolean
  onNewTask: () => void
}

export default function TasksToolbar({
  projectId,
  showGroupControl = false,
  onNewTask,
}: TasksToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Controles das visualizações de tarefas"
      className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-6 py-2.5"
    >
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <TasksSearchInput projectId={projectId} />
        <TasksFilterMenu projectId={projectId} />
        <TasksSortMenu projectId={projectId} />
        {showGroupControl && (
          <>
            <TasksGroupMenu projectId={projectId} />
            <TasksGroupCollapseButtons projectId={projectId} />
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onNewTask}
        aria-haspopup="dialog"
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-white"
      >
        <Plus className="size-3.5" aria-hidden />
        <span>Nova tarefa</span>
      </button>
    </div>
  )
}

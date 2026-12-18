import { getProjectProgress } from '../../utils/getProjectProgress'

interface ProjectProgressProps {
  tasksDone: number
  tasksTotal: number
  color: string
}

export default function ProjectProgress({ tasksDone, tasksTotal, color }: ProjectProgressProps) {
  const percent = getProjectProgress(tasksDone, tasksTotal)
  const hasTasks = tasksTotal > 0

  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-label="Progresso do projeto"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1 flex-1 overflow-hidden rounded-full bg-accent"
      >
        <div
          className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
      {hasTasks && (
        <span className="w-9 text-right text-xs font-semibold text-foreground tabular-nums">
          {percent}%
        </span>
      )}
    </div>
  )
}

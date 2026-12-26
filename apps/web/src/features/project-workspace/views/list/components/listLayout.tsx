import { CircleUserRound } from 'lucide-react'
import { PRIORITIES, TASK_STATUSES, type ProjectMember } from '@taskflow/contracts'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'

export const LIST_GRID_COLS =
  'grid grid-cols-[2.25rem_minmax(18rem,1fr)_8.5rem_10.5rem_7.5rem_8.5rem_9.5rem_2.5rem] items-center gap-2'

export function MemberAvatar({ member }: { member: ProjectMember }) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: member.color_hex }}
      className="grid size-4 shrink-0 place-items-center rounded-full text-[9px] font-semibold text-white"
    >
      {member.initials}
    </span>
  )
}

export const UNASSIGNED_ICON = (
  <CircleUserRound className="size-4 shrink-0 text-zinc-500" strokeDasharray="3 3" aria-hidden />
)

export const STATUS_PICKER_OPTIONS = TASK_STATUSES.map((value, index) => ({
  value,
  label: TASK_STATUS_CONFIG[value].label,
  number: index + 1,
  icon: <TaskStatusIcon status={value} />,
}))

export const PRIORITY_PICKER_OPTIONS = [null, ...PRIORITIES].map((value, number) => ({
  value,
  label: value ? TASK_PRIORITY_CONFIG[value].label : NO_PRIORITY.label,
  number,
  icon: <TaskPriorityIcon priority={value} colored={value !== null} />,
}))

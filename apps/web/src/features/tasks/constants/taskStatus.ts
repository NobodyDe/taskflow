import type { TaskStatus } from '@taskflow/contracts'

export const TASK_STATUS_CONFIG: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'To Do', color: '#aaa7a1' },
  in_progress: { label: 'In Progress', color: '#e5a429' },
  review: { label: 'Review', color: '#a98deb' },
  done: { label: 'Done', color: '#5cba86' },
}

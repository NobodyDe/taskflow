import { Calendar, CalendarClock, CalendarX } from 'lucide-react'
import type { ProjectStatus } from '@taskflow/contracts'
import type { DueState } from '@/lib/date/getDueState'
import { daysUntil } from '@/lib/date/getDueState'
import { formatShortDate } from '@/lib/date/formatShortDate'
import { parseApiDate } from '@/lib/date/parseApiDate'
import { getProjectDueState } from '../../utils/getProjectDueState'

interface ProjectDueDateProps {
  dueAt: string
  status: ProjectStatus
}

const DUE_STYLE: Record<DueState, { icon: typeof Calendar; color?: string }> = {
  on_track: { icon: Calendar },
  due_soon: { icon: CalendarClock, color: '#fbbf24' },
  overdue: { icon: CalendarX, color: 'var(--color-danger)' },
}

function getDueHint(state: DueState, days: number) {
  if (state === 'overdue') return days === 0 ? 'vence hoje' : 'atrasado'
  if (state === 'due_soon') return days === 1 ? 'amanhã' : `em ${days} dias`
  return null
}

export default function ProjectDueDate({ dueAt, status }: ProjectDueDateProps) {
  const date = parseApiDate(dueAt)
  const state = getProjectDueState({ status, due_at: dueAt })
  const hint = getDueHint(state, daysUntil(date))
  const { icon: Icon, color } = DUE_STYLE[state]

  return (
    <span className="inline-flex items-center gap-1.5" style={{ color }} title="Data de entrega">
      <Icon className="size-3.5" aria-hidden />
      <time dateTime={date.toISOString()}>
        {formatShortDate(date)}
        {hint && ` · ${hint}`}
      </time>
    </span>
  )
}

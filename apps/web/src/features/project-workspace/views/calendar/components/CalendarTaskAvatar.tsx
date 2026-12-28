import { UserRound } from 'lucide-react'
import type { ProjectMember } from '@taskflow/contracts'

interface CalendarTaskAvatarProps {
  assignee: ProjectMember | null
  size?: 'sm' | 'md'
}

export default function CalendarTaskAvatar({ assignee, size = 'sm' }: CalendarTaskAvatarProps) {
  const fullName = assignee ? `${assignee.first_name} ${assignee.last_name}` : 'Sem responsável'
  const dimensions = size === 'sm' ? 'size-4 text-[9px]' : 'size-5 text-[10px]'
  const iconSize = size === 'sm' ? 10 : 12

  if (assignee) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/10 font-semibold text-white ${dimensions}`}
        style={{ backgroundColor: assignee.color_hex }}
        title={fullName}
      >
        {assignee.initials}
      </span>
    )
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-white/20 text-muted-foreground ${dimensions}`}
      title={fullName}
    >
      <UserRound size={iconSize} aria-hidden />
    </span>
  )
}

import { UserRound } from 'lucide-react'
import type { ProjectMember } from '@taskflow/contracts'
import PersonAvatar from '@/components/common/PersonAvatar'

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
      <PersonAvatar
        person={assignee}
        title={fullName}
        className={`border border-white/10 ${dimensions}`}
      />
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

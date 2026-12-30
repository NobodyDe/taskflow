import type { ProjectMember } from '@taskflow/contracts'
import { cn } from 'cn'
import { Avatar } from 'radix-ui'

interface PersonAvatarProps {
  person?: Partial<Pick<ProjectMember, 'initials' | 'color_hex' | 'avatar_url'>> | null
  /** Sem título, o avatar é decorativo: o nome já está escrito ao lado. */
  title?: string
  className?: string
}

export default function PersonAvatar({ person, title, className }: PersonAvatarProps) {
  return (
    <Avatar.Root
      title={title}
      aria-hidden={!title}
      style={{ backgroundColor: person?.color_hex }}
      className={cn(
        'flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#26262a] text-[9px] font-semibold text-white',
        className
      )}
    >
      {person?.avatar_url && (
        <Avatar.Image
          src={person.avatar_url}
          alt={title ?? ''}
          className="size-full object-cover"
        />
      )}
      <Avatar.Fallback>{person?.initials}</Avatar.Fallback>
    </Avatar.Root>
  )
}

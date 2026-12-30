import { cn } from 'cn'
import { Avatar } from 'radix-ui'

interface ProjectColorBadgeProps {
  color: string
  imageUrl?: string | null
  size?: 'sm' | 'md'
  className?: string
}

export default function ProjectColorBadge({
  color,
  imageUrl,
  size = 'md',
  className,
}: ProjectColorBadgeProps) {
  return (
    <Avatar.Root
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-lg',
        size === 'sm' ? 'size-8' : 'size-9',
        className
      )}
      style={{ backgroundColor: `${color}1f` }}
    >
      {imageUrl && <Avatar.Image src={imageUrl} alt="" className="size-full object-cover" />}
      <Avatar.Fallback
        className={cn('rounded-sm', size === 'sm' ? 'size-2.5' : 'size-3')}
        style={{ backgroundColor: color }}
      />
    </Avatar.Root>
  )
}

import { cn } from 'cn'

interface ProjectColorBadgeProps {
  color: string
  size?: 'sm' | 'md'
  className?: string
}

export default function ProjectColorBadge({
  color,
  size = 'md',
  className,
}: ProjectColorBadgeProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-lg',
        size === 'sm' ? 'size-8' : 'size-9',
        className
      )}
      style={{ backgroundColor: `${color}1f` }}
    >
      <span
        className={cn('rounded-sm', size === 'sm' ? 'size-2.5' : 'size-3')}
        style={{ backgroundColor: color }}
      />
    </span>
  )
}

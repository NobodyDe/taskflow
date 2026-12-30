import { cn } from 'cn'
import { Avatar } from 'radix-ui'

interface ProjectColorBadgeProps {
  color: string
  imageUrl?: string | null
  size?: 'xs' | 'sm' | 'md'
  className?: string
  title?: string
}

const SIZE_CLASSES = {
  xs: { root: 'size-4 rounded-[4px]', fallback: 'size-2 rounded-[2px]' },
  sm: { root: 'size-8 rounded-lg', fallback: 'size-2.5 rounded-sm' },
  md: { root: 'size-9 rounded-lg', fallback: 'size-3 rounded-sm' },
} as const

export default function ProjectColorBadge({
  color,
  imageUrl,
  size = 'md',
  className,
  title,
}: ProjectColorBadgeProps) {
  const classes = SIZE_CLASSES[size]

  return (
    <Avatar.Root
      aria-hidden={!title}
      title={title}
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden',
        classes.root,
        className
      )}
      style={{ backgroundColor: `${color}1f` }}
    >
      {imageUrl && <Avatar.Image src={imageUrl} alt="" className="size-full object-cover" />}
      <Avatar.Fallback className={classes.fallback} style={{ backgroundColor: color }} />
    </Avatar.Root>
  )
}

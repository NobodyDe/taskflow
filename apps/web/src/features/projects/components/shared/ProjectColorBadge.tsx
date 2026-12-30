import { cn } from 'cn'
import { Avatar } from 'radix-ui'
import ProjectIcon from './ProjectIcon'

interface ProjectColorBadgeProps {
  color: string
  icon: string | null
  /** Quando existe, aparece no lugar do ícone. */
  imageUrl?: string | null
  size?: 'xs' | 'sm' | 'md'
  className?: string
  title?: string
}

const SIZE_CLASSES = {
  xs: { root: 'size-4 rounded-[4px]', icon: 'size-3' },
  sm: { root: 'size-8 rounded-lg', icon: 'size-[18px]' },
  md: { root: 'size-9 rounded-lg', icon: 'size-5' },
} as const

export default function ProjectColorBadge({
  color,
  icon,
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
      <Avatar.Fallback style={{ color }}>
        <ProjectIcon name={icon} className={classes.icon} />
      </Avatar.Fallback>
    </Avatar.Root>
  )
}

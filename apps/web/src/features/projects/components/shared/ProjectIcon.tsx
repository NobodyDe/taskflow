import { projectIconPath } from '../../utils/projectIconPath'

interface ProjectIconProps {
  name: string | null
  className?: string
}

export default function ProjectIcon({ name, className }: ProjectIconProps) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden className={className}>
      <path d={projectIconPath(name)} />
    </svg>
  )
}

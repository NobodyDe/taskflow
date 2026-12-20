import type { ComponentType } from 'react'

interface ProjectViewPlaceholderProps {
  icon: ComponentType<{ className?: string; strokeWidth?: number }>
  title: string
  description: string
  projectName: string
}

export default function ProjectViewPlaceholder({
  icon: Icon,
  title,
  description,
  projectName,
}: ProjectViewPlaceholderProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-input bg-card text-primary shadow-lg">
        <Icon className="size-6" strokeWidth={1.8} />
      </div>
      <span className="mb-2 text-xs font-medium text-muted-foreground">{projectName}</span>
      <h2 className="mb-2 text-xl font-semibold tracking-tight text-foreground">{title}</h2>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}

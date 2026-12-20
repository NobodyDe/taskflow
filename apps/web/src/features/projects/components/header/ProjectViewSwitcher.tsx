import type { ComponentType } from 'react'
import { LayoutGrid, List, Table2 } from 'lucide-react'
import { cn } from 'cn'
import type { ProjectViewMode } from '../../constants/projectViews'

interface ProjectViewSwitcherProps {
  value: ProjectViewMode
  onChange: (mode: ProjectViewMode) => void
}

const VIEW_OPTIONS: {
  mode: ProjectViewMode
  label: string
  icon: ComponentType<{ className?: string }>
}[] = [
  { mode: 'grid', label: 'Grade', icon: LayoutGrid },
  { mode: 'list', label: 'Lista', icon: List },
  { mode: 'table', label: 'Tabela', icon: Table2 },
]

export default function ProjectViewSwitcher({ value, onChange }: ProjectViewSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Modo de visualização dos projetos"
      className="inline-flex h-9 items-center rounded-lg border border-border bg-secondary p-0.5"
    >
      {VIEW_OPTIONS.map(({ mode, label, icon: Icon }) => {
        const isActive = value === mode

        return (
          <button
            key={mode}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(mode)}
            className={cn(
              'inline-flex h-full items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors',
              isActive
                ? 'bg-accent text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="size-3.5" aria-hidden />
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}

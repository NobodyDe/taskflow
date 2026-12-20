import { ChevronDown } from 'lucide-react'
import { PROJECT_STATUSES, type ProjectStatus } from '@taskflow/contracts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PROJECT_STATUS } from '../../constants/projectStatus'
import type { ProjectStatusFilterValue } from '../../utils/filterProjects'

interface ProjectStatusFilterProps {
  value: ProjectStatusFilterValue
  onChange: (value: ProjectStatusFilterValue) => void
}

export default function ProjectStatusFilter({ value, onChange }: ProjectStatusFilterProps) {
  const activeConfig = value === 'all' ? null : PROJECT_STATUS[value]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Filtrar projetos por status"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-secondary px-3 text-xs font-medium text-foreground transition-colors hover:border-ring hover:bg-hover focus-visible:border-ring focus-visible:outline-none data-[state=open]:border-ring"
        >
          {activeConfig && (
            <span
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: activeConfig.color }}
              aria-hidden
            />
          )}
          <span>{activeConfig ? activeConfig.label : 'Todos os status'}</span>
          <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(nextValue) => onChange(nextValue as ProjectStatusFilterValue)}
        >
          <DropdownMenuRadioItem value="all">Todos os status</DropdownMenuRadioItem>
          <DropdownMenuSeparator />
          {PROJECT_STATUSES.map((statusKey: ProjectStatus) => {
            const config = PROJECT_STATUS[statusKey]
            return (
              <DropdownMenuRadioItem key={statusKey} value={statusKey}>
                <span
                  className="size-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: config.color }}
                  aria-hidden
                />
                {config.label}
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

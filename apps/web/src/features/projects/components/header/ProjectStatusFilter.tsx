import { ChevronDown } from 'lucide-react'
import { PROJECT_STATUSES } from '@taskflow/contracts'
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
import ProjectStatusIcon from '../shared/ProjectStatusIcon'

interface ProjectStatusFilterProps {
  value: ProjectStatusFilterValue
  onChange: (value: ProjectStatusFilterValue) => void
}

export default function ProjectStatusFilter({ value, onChange }: ProjectStatusFilterProps) {

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Filtrar projetos por status"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-secondary px-3 text-xs font-medium text-foreground transition-colors hover:border-ring hover:bg-hover focus-visible:border-ring focus-visible:outline-none data-[state=open]:border-ring"
        >
          {value !== 'all' && <ProjectStatusIcon status={value} size={14} />}
          <span>{value === 'all' ? 'Todos os status' : PROJECT_STATUS[value].label}</span>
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
          {PROJECT_STATUSES.map((statusKey) => (
            <DropdownMenuRadioItem key={statusKey} value={statusKey}>
              <ProjectStatusIcon status={statusKey} />
              {PROJECT_STATUS[statusKey].label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

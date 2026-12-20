import { ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  PROJECT_SORT_KEYS,
  PROJECT_SORT_LABELS,
  type ProjectSortKey,
} from '../../constants/projectViews'

interface ProjectSortSelectProps {
  value: ProjectSortKey
  onChange: (value: ProjectSortKey) => void
}

export default function ProjectSortSelect({ value, onChange }: ProjectSortSelectProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Ordenar projetos"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-secondary px-3 text-xs font-medium text-foreground transition-colors hover:border-ring hover:bg-hover focus-visible:border-ring focus-visible:outline-none data-[state=open]:border-ring"
        >
          <span className="text-muted-foreground">Ordenar:</span>
          <span>{PROJECT_SORT_LABELS[value]}</span>
          <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(nextValue) => onChange(nextValue as ProjectSortKey)}
        >
          {PROJECT_SORT_KEYS.map((key) => (
            <DropdownMenuRadioItem key={key} value={key}>
              {PROJECT_SORT_LABELS[key]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

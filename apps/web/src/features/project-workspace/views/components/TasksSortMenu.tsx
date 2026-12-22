import { ArrowUpDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { TASK_SORT_KEYS, TASK_SORT_LABELS, type TaskSortKey } from '../constants/taskFilters'
import { selectProjectTaskFilters, useTasksViewFilterStore } from '../store/useTasksViewFilterStore'

interface TasksSortMenuProps {
  projectId: string
}

export default function TasksSortMenu({ projectId }: TasksSortMenuProps) {
  const { sort } = useTasksViewFilterStore(selectProjectTaskFilters(projectId))
  const setSort = useTasksViewFilterStore((state) => state.setSort)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Ordenar tarefas"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[state=open]:bg-hover data-[state=open]:text-foreground"
        >
          <ArrowUpDown className="size-3.5 shrink-0" aria-hidden />
          <span>Ordenar:</span>
          <span className="text-foreground">{TASK_SORT_LABELS[sort]}</span>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuLabel>Ordenar por</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(nextValue) => setSort(projectId, nextValue as TaskSortKey)}
        >
          {TASK_SORT_KEYS.map((key) => (
            <DropdownMenuRadioItem key={key} value={key}>
              {TASK_SORT_LABELS[key]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

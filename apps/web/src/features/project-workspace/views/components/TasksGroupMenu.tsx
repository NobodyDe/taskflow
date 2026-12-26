import { LayoutList } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { TASK_GROUP_KEYS, TASK_GROUP_LABELS, type TaskGroupKey } from '../constants/taskFilters'
import { selectProjectTaskFilters, useTasksViewFilterStore } from '../store/useTasksViewFilterStore'

interface TasksGroupMenuProps {
  projectId: string
}

export default function TasksGroupMenu({ projectId }: TasksGroupMenuProps) {
  const { groupBy } = useTasksViewFilterStore(selectProjectTaskFilters(projectId))
  const setGroupBy = useTasksViewFilterStore((state) => state.setGroupBy)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Agrupar tarefas"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[state=open]:bg-hover data-[state=open]:text-foreground"
        >
          <LayoutList className="size-3.5 shrink-0" aria-hidden />
          <span>Agrupar:</span>
          <span className="text-foreground">{TASK_GROUP_LABELS[groupBy]}</span>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuLabel>Agrupar por</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={groupBy}
          onValueChange={(nextValue) => setGroupBy(projectId, nextValue as TaskGroupKey)}
        >
          {TASK_GROUP_KEYS.map((key) => (
            <DropdownMenuRadioItem key={key} value={key}>
              {TASK_GROUP_LABELS[key]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

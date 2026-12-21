import { ListFilter, RotateCcw } from 'lucide-react'
import { cn } from 'cn'
import { PRIORITIES } from '@taskflow/contracts'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'
import { selectProjectTaskFilters, useTasksViewFilterStore } from '../store/useTasksViewFilterStore'

interface TasksFilterMenuProps {
  projectId: string
}

export default function TasksFilterMenu({ projectId }: TasksFilterMenuProps) {
  const { priorities } = useTasksViewFilterStore(selectProjectTaskFilters(projectId))
  const togglePriority = useTasksViewFilterStore((state) => state.togglePriority)
  const clearFilters = useTasksViewFilterStore((state) => state.clearFilters)

  const activeCount = priorities.length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Filtrar tarefas"
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[state=open]:bg-hover',
            activeCount > 0
              ? 'bg-accent text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <ListFilter className="size-3.5 shrink-0" aria-hidden />
          <span>Filtrar</span>
          {activeCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums">
              {activeCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuLabel>Prioridade</DropdownMenuLabel>

        {[...PRIORITIES, null].map((priority) => {
          const config = priority ? TASK_PRIORITY_CONFIG[priority] : NO_PRIORITY
          const checked = priorities.includes(priority)

          return (
            <DropdownMenuCheckboxItem
              key={priority ?? 'none'}
              checked={checked}
              onSelect={(event) => event.preventDefault()}
              onCheckedChange={() => togglePriority(projectId, priority)}
            >
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: config.color }}
                aria-hidden
              />
              {config.label}
            </DropdownMenuCheckboxItem>
          )
        })}

        {activeCount > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => clearFilters(projectId)}>
              <RotateCcw className="size-3.5" aria-hidden />
              Limpar filtros
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

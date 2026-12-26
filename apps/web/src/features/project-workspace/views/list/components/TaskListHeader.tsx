import ListCheckbox from './ListCheckbox'
import { LIST_GRID_COLS } from './listLayout'

interface TaskListHeaderProps {
  allSelected: boolean
  partiallySelected: boolean
  hasVisibleTasks: boolean
  onToggleAll: () => void
}

export default function TaskListHeader({
  allSelected,
  partiallySelected,
  hasVisibleTasks,
  onToggleAll,
}: TaskListHeaderProps) {
  return (
    <div
      role="row"
      className={`${LIST_GRID_COLS} sticky top-0 z-20 h-9 border-b border-border bg-background px-6 text-xs font-medium text-muted-foreground select-none`}
    >
      <div role="columnheader" className="flex items-center">
        <ListCheckbox
          checked={allSelected}
          indeterminate={partiallySelected}
          disabled={!hasVisibleTasks}
          ariaLabel={
            allSelected ? 'Desselecionar todas as tarefas' : 'Selecionar todas as tarefas'
          }
          onChange={onToggleAll}
        />
      </div>
      <div role="columnheader">Tarefa</div>
      <div role="columnheader">Status</div>
      <div role="columnheader">Responsável</div>
      <div role="columnheader">Prioridade</div>
      <div role="columnheader">Prazo</div>
      <div role="columnheader">Tags</div>
      <div role="columnheader" aria-label="Ações" />
    </div>
  )
}

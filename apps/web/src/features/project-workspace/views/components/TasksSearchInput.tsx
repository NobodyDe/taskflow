import { Search, X } from 'lucide-react'
import { useTasksViewFilterStore } from '../store/useTasksViewFilterStore'

interface TasksSearchInputProps {
  projectId: string
}

export default function TasksSearchInput({ projectId }: TasksSearchInputProps) {
  const search = useTasksViewFilterStore((state) => state.byProject[projectId]?.search ?? '')
  const setSearch = useTasksViewFilterStore((state) => state.setSearch)

  return (
    <div className="relative w-full sm:w-64">
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle"
        aria-hidden
      />
      <input
        type="search"
        aria-label="Buscar tarefas"
        placeholder="Buscar tarefas"
        value={search}
        onChange={(event) => setSearch(projectId, event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.currentTarget.blur()
          }
        }}
        className="h-8 w-full rounded-lg border border-border bg-secondary/50 pr-7 pl-8 text-xs text-foreground placeholder:text-subtle transition-colors focus:border-ring focus:bg-secondary focus:outline-none"
      />
      {search.length > 0 && (
        <button
          type="button"
          aria-label="Limpar busca"
          onClick={() => setSearch(projectId, '')}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-subtle transition-colors hover:text-foreground"
        >
          <X className="size-3.5" aria-hidden />
        </button>
      )}
    </div>
  )
}

import { SearchX } from 'lucide-react'

interface EmptyFilteredProjectsProps {
  onClearFilters: () => void
}

export default function EmptyFilteredProjects({ onClearFilters }: EmptyFilteredProjectsProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
      <div className="mb-3 flex size-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
        <SearchX className="size-5" aria-hidden />
      </div>
      <h2 className="mb-1 text-sm font-semibold text-foreground">Nenhum projeto encontrado</h2>
      <p className="mb-5 max-w-xs text-xs leading-relaxed text-muted-foreground">
        Não encontramos projetos que correspondam aos filtros aplicados.
      </p>
      <button
        type="button"
        onClick={onClearFilters}
        className="rounded-lg border border-border bg-secondary px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-ring hover:bg-hover"
      >
        Limpar filtros
      </button>
    </div>
  )
}

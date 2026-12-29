import { Plus, Search, X } from 'lucide-react'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCreateProjectModal } from '../../store/useCreateProjectModal'
import type { ProjectSortKey, ProjectViewMode } from '../../constants/projectViews'
import type { ProjectStatusFilterValue } from '../../utils/filterProjects'
import ProjectSortSelect from './ProjectSortSelect'
import ProjectStatusFilter from './ProjectStatusFilter'
import ProjectViewSwitcher from './ProjectViewSwitcher'

interface ProjectsHeaderProps {
  search: string
  onSearchChange: (value: string) => void
  status: ProjectStatusFilterValue
  onStatusChange: (value: ProjectStatusFilterValue) => void
  sort: ProjectSortKey
  onSortChange: (value: ProjectSortKey) => void
  viewMode: ProjectViewMode
  onViewModeChange: (mode: ProjectViewMode) => void
}

export default function ProjectsHeader({
  search,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
}: ProjectsHeaderProps) {
  const { user } = useAuthStore()
  const openCreateProject = useCreateProjectModal((state) => state.open)

  return (
    <header className="shrink-0 border-b border-border px-4 pt-6 pb-5 sm:px-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="mb-1 text-2xl font-semibold tracking-tight text-foreground">
            {user?.first_name ? `Olá, ${user.first_name}` : 'Olá'}
          </h1>
          <p className="text-sm text-muted-foreground">
            Em qual projeto vamos trabalhar hoje?
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateProject}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white"
        >
          <Plus className="size-4" />
          Projeto
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-subtle"
              aria-hidden
            />
            <input
              type="search"
              aria-label="Buscar projetos"
              placeholder="Buscar projetos..."
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-secondary pr-8 pl-8.5 text-xs text-foreground placeholder:text-subtle transition-colors focus:border-ring focus:outline-none"
            />
            {search.length > 0 && (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => onSearchChange('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-subtle transition-colors hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <ProjectStatusFilter value={status} onChange={onStatusChange} />
          <ProjectSortSelect value={sort} onChange={onSortChange} />
        </div>

        <ProjectViewSwitcher value={viewMode} onChange={onViewModeChange} />
      </div>
    </header>
  )
}

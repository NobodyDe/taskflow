import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import { useProjectsView } from '../hooks/useProjectsView'
import EmptyFilteredProjects from './EmptyFilteredProjects'
import ProjectsHeader from './header/ProjectsHeader'
import ProjectsGridView from './views/ProjectsGridView'
import ProjectsListView from './views/ProjectsListView'
import ProjectsTableView from './views/ProjectsTableView'

export default function ProjectsList({ projects }: { projects: ProjectWithTaskCounts[] }) {
  const {
    search,
    setSearch,
    status,
    setStatus,
    sort,
    setSort,
    viewMode,
    setViewMode,
    filteredProjects,
    clearFilters,
  } = useProjectsView(projects)

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <ProjectsHeader
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        sort={sort}
        onSortChange={setSort}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        {filteredProjects.length === 0 ? (
          <EmptyFilteredProjects onClearFilters={clearFilters} />
        ) : viewMode === 'list' ? (
          <ProjectsListView projects={filteredProjects} />
        ) : viewMode === 'table' ? (
          <ProjectsTableView projects={filteredProjects} />
        ) : (
          <ProjectsGridView projects={filteredProjects} />
        )}
      </div>
    </section>
  )
}

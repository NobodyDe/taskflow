import type { ProjectStatus, ProjectWithTaskCounts } from '@taskflow/contracts'
import { parseApiDate } from '@/lib/date/parseApiDate'
import type { ProjectSortKey } from '../constants/projectViews'
import { getProjectProgress } from './getProjectProgress'

export type ProjectStatusFilterValue = ProjectStatus | 'all'

export interface ProjectFilterParams {
  search: string
  status: ProjectStatusFilterValue
  sort: ProjectSortKey
}

export function filterAndSortProjects(
  projects: ProjectWithTaskCounts[],
  { search, status, sort }: ProjectFilterParams
): ProjectWithTaskCounts[] {
  const normalizedQuery = search.trim().toLowerCase()

  const filtered = projects.filter((project) => {
    const matchesStatus = status === 'all' || project.status === status
    if (!matchesStatus) return false

    if (!normalizedQuery) return true

    return (
      project.name.toLowerCase().includes(normalizedQuery) ||
      project.description.toLowerCase().includes(normalizedQuery)
    )
  })

  return [...filtered].sort((a, b) => {
    switch (sort) {
      case 'due_asc':
        return parseApiDate(a.due_at).getTime() - parseApiDate(b.due_at).getTime()
      case 'name_asc':
        return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' })
      case 'progress_desc':
        return (
          getProjectProgress(b.tasks_done, b.tasks_total) -
          getProjectProgress(a.tasks_done, a.tasks_total)
        )
      case 'recent':
      default:
        return parseApiDate(b.updated_at).getTime() - parseApiDate(a.updated_at).getTime()
    }
  })
}

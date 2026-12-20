import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { PROJECT_STATUSES, type ProjectStatus, type ProjectWithTaskCounts } from '@taskflow/contracts'
import {
  isProjectSortKey,
  isProjectViewMode,
  PROJECT_VIEW_STORAGE_KEY,
  type ProjectSortKey,
  type ProjectViewMode,
} from '../constants/projectViews'
import {
  filterAndSortProjects,
  type ProjectStatusFilterValue,
} from '../utils/filterProjects'

function isProjectStatus(value: string | null): value is ProjectStatus {
  return value !== null && (PROJECT_STATUSES as readonly string[]).includes(value)
}

function getInitialViewMode(): ProjectViewMode {
  try {
    const stored = window.localStorage.getItem(PROJECT_VIEW_STORAGE_KEY)
    return isProjectViewMode(stored) ? stored : 'grid'
  } catch {
    return 'grid'
  }
}

export function useProjectsView(projects: ProjectWithTaskCounts[]) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [viewMode, setViewModeState] = useState<ProjectViewMode>(getInitialViewMode)

  const search = searchParams.get('q') ?? ''
  const rawStatus = searchParams.get('status')
  const status: ProjectStatusFilterValue = isProjectStatus(rawStatus) ? rawStatus : 'all'
  const rawSort = searchParams.get('sort')
  const sort: ProjectSortKey = isProjectSortKey(rawSort) ? rawSort : 'recent'

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (!value) {
            next.delete(key)
          } else {
            next.set(key, value)
          }
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const setSearch = useCallback(
    (value: string) => {
      updateParam('q', value.trim().length > 0 ? value : null)
    },
    [updateParam]
  )

  const setStatus = useCallback(
    (value: ProjectStatusFilterValue) => {
      updateParam('status', value === 'all' ? null : value)
    },
    [updateParam]
  )

  const setSort = useCallback(
    (value: ProjectSortKey) => {
      updateParam('sort', value === 'recent' ? null : value)
    },
    [updateParam]
  )

  const setViewMode = useCallback((mode: ProjectViewMode) => {
    setViewModeState(mode)
    try {
      window.localStorage.setItem(PROJECT_VIEW_STORAGE_KEY, mode)
    } catch {
      // ignora restrições de armazenamento privado
    }
  }, [])

  const clearFilters = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('q')
        next.delete('status')
        return next
      },
      { replace: true }
    )
  }, [setSearchParams])

  const filteredProjects = useMemo(
    () => filterAndSortProjects(projects, { search, status, sort }),
    [projects, search, status, sort]
  )

  const hasActiveFilters = search.trim().length > 0 || status !== 'all'

  return {
    search,
    setSearch,
    status,
    setStatus,
    sort,
    setSort,
    viewMode,
    setViewMode,
    filteredProjects,
    hasActiveFilters,
    clearFilters,
  }
}

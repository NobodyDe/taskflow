import { create } from 'zustand'
import type { Priority } from '@taskflow/contracts'
import type { TaskGroupKey, TaskSortKey } from '../constants/taskFilters'
import { DEFAULT_TASKS_FILTER_STATE, type TasksViewFilterState } from '../utils/applyTaskFilters'

interface TasksViewFilterStore {
  byProject: Record<string, TasksViewFilterState>
  collapsedGroupsByProject: Record<string, string[]>
  setSearch: (projectId: string, search: string) => void
  togglePriority: (projectId: string, priority: Priority | null) => void
  setSort: (projectId: string, sort: TaskSortKey) => void
  setGroupBy: (projectId: string, groupBy: TaskGroupKey) => void
  toggleCollapsedGroup: (projectId: string, groupKey: string) => void
  collapseAllGroups: (projectId: string, groupKeys: string[]) => void
  expandAllGroups: (projectId: string) => void
  clearFilters: (projectId: string) => void
  resetProject: (projectId: string) => void
}

const EMPTY_COLLAPSED_GROUPS: readonly string[] = Object.freeze([])

function getProjectState(
  byProject: Record<string, TasksViewFilterState>,
  projectId: string
): TasksViewFilterState {
  return byProject[projectId] ?? DEFAULT_TASKS_FILTER_STATE
}

export const useTasksViewFilterStore = create<TasksViewFilterStore>((set) => ({
  byProject: {},
  collapsedGroupsByProject: {},

  setSearch: (projectId, search) =>
    set((state) => {
      const current = getProjectState(state.byProject, projectId)
      return {
        byProject: {
          ...state.byProject,
          [projectId]: { ...current, search },
        },
      }
    }),

  togglePriority: (projectId, priority) =>
    set((state) => {
      const current = getProjectState(state.byProject, projectId)
      const exists = current.priorities.includes(priority)
      const nextPriorities = exists
        ? current.priorities.filter((item) => item !== priority)
        : [...current.priorities, priority]

      return {
        byProject: {
          ...state.byProject,
          [projectId]: { ...current, priorities: nextPriorities },
        },
      }
    }),

  setSort: (projectId, sort) =>
    set((state) => {
      const current = getProjectState(state.byProject, projectId)
      return {
        byProject: {
          ...state.byProject,
          [projectId]: { ...current, sort },
        },
      }
    }),

  setGroupBy: (projectId, groupBy) =>
    set((state) => {
      const current = getProjectState(state.byProject, projectId)
      return {
        byProject: {
          ...state.byProject,
          [projectId]: { ...current, groupBy },
        },
      }
    }),

  toggleCollapsedGroup: (projectId, groupKey) =>
    set((state) => {
      const current = state.collapsedGroupsByProject[projectId] ?? []
      const exists = current.includes(groupKey)
      const next = exists ? current.filter((key) => key !== groupKey) : [...current, groupKey]
      return {
        collapsedGroupsByProject: {
          ...state.collapsedGroupsByProject,
          [projectId]: next,
        },
      }
    }),

  collapseAllGroups: (projectId, groupKeys) =>
    set((state) => ({
      collapsedGroupsByProject: {
        ...state.collapsedGroupsByProject,
        [projectId]: Array.from(new Set(groupKeys)),
      },
    })),

  expandAllGroups: (projectId) =>
    set((state) => ({
      collapsedGroupsByProject: {
        ...state.collapsedGroupsByProject,
        [projectId]: [],
      },
    })),

  clearFilters: (projectId) =>
    set((state) => {
      const current = getProjectState(state.byProject, projectId)
      return {
        byProject: {
          ...state.byProject,
          [projectId]: { ...current, priorities: [] },
        },
      }
    }),

  resetProject: (projectId) =>
    set((state) => {
      const next = { ...state.byProject }
      delete next[projectId]
      const nextCollapsed = { ...state.collapsedGroupsByProject }
      delete nextCollapsed[projectId]
      return { byProject: next, collapsedGroupsByProject: nextCollapsed }
    }),
}))

export function selectProjectTaskFilters(projectId: string) {
  return (state: TasksViewFilterStore): TasksViewFilterState =>
    state.byProject[projectId] ?? DEFAULT_TASKS_FILTER_STATE
}

export function selectProjectCollapsedGroups(projectId: string) {
  return (state: TasksViewFilterStore): readonly string[] =>
    state.collapsedGroupsByProject[projectId] ?? EMPTY_COLLAPSED_GROUPS
}

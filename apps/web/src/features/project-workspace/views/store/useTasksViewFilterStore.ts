import { create } from 'zustand'
import type { Priority } from '@taskflow/contracts'
import type { TaskSortKey } from '../constants/taskFilters'
import { DEFAULT_TASKS_FILTER_STATE, type TasksViewFilterState } from '../utils/applyTaskFilters'

interface TasksViewFilterStore {
  byProject: Record<string, TasksViewFilterState>
  setSearch: (projectId: string, search: string) => void
  togglePriority: (projectId: string, priority: Priority | null) => void
  setSort: (projectId: string, sort: TaskSortKey) => void
  clearFilters: (projectId: string) => void
  resetProject: (projectId: string) => void
}

function getProjectState(
  byProject: Record<string, TasksViewFilterState>,
  projectId: string
): TasksViewFilterState {
  return byProject[projectId] ?? DEFAULT_TASKS_FILTER_STATE
}

export const useTasksViewFilterStore = create<TasksViewFilterStore>((set) => ({
  byProject: {},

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
      return { byProject: next }
    }),
}))

export function selectProjectTaskFilters(projectId: string) {
  return (state: TasksViewFilterStore): TasksViewFilterState =>
    state.byProject[projectId] ?? DEFAULT_TASKS_FILTER_STATE
}

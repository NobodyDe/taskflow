export const PROJECT_VIEW_MODES = ['grid', 'list', 'table'] as const
export type ProjectViewMode = (typeof PROJECT_VIEW_MODES)[number]

export const PROJECT_SORT_KEYS = ['recent', 'due_asc', 'name_asc', 'progress_desc'] as const
export type ProjectSortKey = (typeof PROJECT_SORT_KEYS)[number]

export const PROJECT_SORT_LABELS: Record<ProjectSortKey, string> = {
  recent: 'Mais recentes',
  due_asc: 'Prazo mais próximo',
  name_asc: 'Nome (A–Z)',
  progress_desc: 'Maior progresso',
}

export const PROJECT_VIEW_STORAGE_KEY = 'taskflow:projects:view-mode'

export function isProjectViewMode(value: string | null): value is ProjectViewMode {
  return value !== null && (PROJECT_VIEW_MODES as readonly string[]).includes(value)
}

export function isProjectSortKey(value: string | null): value is ProjectSortKey {
  return value !== null && (PROJECT_SORT_KEYS as readonly string[]).includes(value)
}

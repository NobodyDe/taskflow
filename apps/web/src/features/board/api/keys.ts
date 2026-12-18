export const boardKeys = {
  columns: (projectId: string) => ['columns', projectId] as const,
  cards: (projectId: string, columnId: string) => ['cards', projectId, columnId] as const,
}

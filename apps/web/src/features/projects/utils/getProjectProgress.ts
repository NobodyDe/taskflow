export function getProjectProgress(tasksDone: number, tasksTotal: number): number {
  if (tasksTotal === 0) return 0
  return Math.round((tasksDone / tasksTotal) * 100)
}

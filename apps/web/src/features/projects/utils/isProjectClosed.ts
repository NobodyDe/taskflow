import type { ProjectStatus } from '@taskflow/contracts'

/** Projeto encerrado não cobra prazo. */
export function isProjectClosed(status: ProjectStatus): boolean {
  return status === 'completed' || status === 'canceled'
}

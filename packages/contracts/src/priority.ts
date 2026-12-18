// A ordem é a mesma do enum `priority` no Postgres: não reordenar.
export const PRIORITIES = ['critical', 'high', 'medium', 'low'] as const

export type Priority = (typeof PRIORITIES)[number]

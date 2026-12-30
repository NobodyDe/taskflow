import { PROJECT_ICON_PATHS } from '../constants/projectIconPaths.ts'

export const DEFAULT_PROJECT_ICON = 'cube'

/** A API não conhece a lista: um nome que saiu do catálogo volta ao padrão. */
export function projectIconPath(name: string | null): string {
  const known = name !== null && Object.hasOwn(PROJECT_ICON_PATHS, name)
  return PROJECT_ICON_PATHS[known ? name : DEFAULT_PROJECT_ICON]
}

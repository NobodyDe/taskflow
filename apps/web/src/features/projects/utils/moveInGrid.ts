/** Índice que recebe o foco, ou null se a tecla não navega. Nas pontas, fica onde está. */
export function moveInGrid(
  key: string,
  index: number,
  total: number,
  columns: number
): number | null {
  const targets: Record<string, number> = {
    ArrowRight: index + 1,
    ArrowLeft: index - 1,
    ArrowDown: index + columns,
    ArrowUp: index - columns,
    Home: 0,
    End: total - 1,
  }
  if (!Object.hasOwn(targets, key)) return null
  const target = targets[key]
  return target >= 0 && target < total ? target : index
}

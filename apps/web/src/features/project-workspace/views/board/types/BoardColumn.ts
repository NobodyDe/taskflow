export interface BoardColumn {
  id: string
  title: string
  color: string
  cardIds: string[]
  wipLimit?: number
}

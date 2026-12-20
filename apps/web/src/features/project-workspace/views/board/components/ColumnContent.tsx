import { useCards } from '@/features/project-workspace/views/board/api'
import Card from './Card'

export default function ColumnContent({
  projectId,
  columnId,
}: {
  projectId: string
  columnId: string
}) {
  const { data: cards = [] } = useCards(projectId, columnId)
  console.log(cards)
  return (
    <div>
      {cards.map((card) => (
        <Card key={card.id} {...card} />
      ))}
    </div>
  )
}

import { useMemo } from 'react'
import { useCards } from '@/features/project-workspace/views/board/api'
import {
  selectProjectTaskFilters,
  useTasksViewFilterStore,
} from '../../store/useTasksViewFilterStore'
import { applyTaskFilters } from '../../utils/applyTaskFilters'
import Card from './Card'

export default function ColumnContent({
  projectId,
  columnId,
}: {
  projectId: string
  columnId: string
}) {
  const { data: cards = [] } = useCards(projectId, columnId)
  const filters = useTasksViewFilterStore(selectProjectTaskFilters(projectId))

  const visibleCards = useMemo(() => applyTaskFilters(cards, filters), [cards, filters])

  return (
    <div>
      {visibleCards.map((card) => (
        <Card key={card.id} {...card} />
      ))}
    </div>
  )
}

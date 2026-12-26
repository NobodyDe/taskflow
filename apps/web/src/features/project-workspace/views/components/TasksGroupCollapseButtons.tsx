import { useMemo } from 'react'
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-react'
import { useProjectMembers, useTasks } from '@/features/tasks/api'
import { groupListTasks } from '../list/utils/groupListTasks'
import {
  selectProjectCollapsedGroups,
  selectProjectTaskFilters,
  useTasksViewFilterStore,
} from '../store/useTasksViewFilterStore'

interface TasksGroupCollapseButtonsProps {
  projectId: string
}

const buttonClass =
  'inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40'

export default function TasksGroupCollapseButtons({ projectId }: TasksGroupCollapseButtonsProps) {
  const filters = useTasksViewFilterStore(selectProjectTaskFilters(projectId))
  const collapsedGroups = useTasksViewFilterStore(selectProjectCollapsedGroups(projectId))
  const collapseAllGroups = useTasksViewFilterStore((state) => state.collapseAllGroups)
  const expandAllGroups = useTasksViewFilterStore((state) => state.expandAllGroups)
  const { data: tasks } = useTasks(projectId)
  const { data: members } = useProjectMembers(projectId)

  const collapsibleGroupKeys = useMemo(() => {
    if (filters.groupBy === 'none') return []
    const { groups } = groupListTasks(tasks ?? [], filters, members ?? [])
    return groups.filter((group) => group.kind.type !== 'none').map((group) => group.key)
  }, [tasks, filters, members])

  if (collapsibleGroupKeys.length === 0) return null

  const collapsedSet = new Set(collapsedGroups)
  const allCollapsed = collapsibleGroupKeys.every((key) => collapsedSet.has(key))
  const allExpanded = collapsibleGroupKeys.every((key) => !collapsedSet.has(key))

  return (
    <>
      <button
        type="button"
        onClick={() => collapseAllGroups(projectId, collapsibleGroupKeys)}
        disabled={allCollapsed}
        className={buttonClass}
      >
        <ChevronsDownUp className="size-3.5 shrink-0" aria-hidden />
        <span>Recolher tudo</span>
      </button>
      <button
        type="button"
        onClick={() => expandAllGroups(projectId)}
        disabled={allExpanded}
        className={buttonClass}
      >
        <ChevronsUpDown className="size-3.5 shrink-0" aria-hidden />
        <span>Expandir todos</span>
      </button>
    </>
  )
}

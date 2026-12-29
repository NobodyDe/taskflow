import { useEffect, useMemo, useState } from 'react'
import { SearchX } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { Task } from '@taskflow/contracts'
import ApiErrorState from '@/components/ui/ApiErrorState'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useProjectMembers, useTasks } from '@/features/tasks/api'
import TaskDragProvider from '@/features/tasks/dnd/TaskDragProvider'
import DeleteTaskDialog from '../../board/components/modals/DeleteTaskDialog'
import {
  selectProjectCollapsedGroups,
  selectProjectTaskFilters,
  useTasksViewFilterStore,
} from '../../store/useTasksViewFilterStore'
import { groupListTasks } from '../utils/groupListTasks'
import BulkDeleteTasksDialog from './BulkDeleteTasksDialog'
import TaskListBulkBar from './TaskListBulkBar'
import TaskListGroup from './TaskListGroup'
import TaskListHeader from './TaskListHeader'

export default function TaskList({ projectId }: { projectId: string }) {
  const navigate = useNavigate()
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [deleteTarget, setDeleteTarget] = useState<Pick<Task, 'id' | 'title'> | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const { data, isPending, isError, error, refetch } = useTasks(projectId)
  const membersQuery = useProjectMembers(projectId)
  const filters = useTasksViewFilterStore(selectProjectTaskFilters(projectId))
  const collapsedGroups = useTasksViewFilterStore(selectProjectCollapsedGroups(projectId))
  const toggleCollapsedGroup = useTasksViewFilterStore((state) => state.toggleCollapsedGroup)
  const clearFilters = useTasksViewFilterStore((state) => state.clearFilters)
  const setSearch = useTasksViewFilterStore((state) => state.setSearch)

  const members = membersQuery.data ?? []

  const { visibleTasks, groups } = useMemo(
    () => groupListTasks(data ?? [], filters, members),
    [data, filters, members]
  )

  const visibleTaskIdSet = useMemo(
    () => new Set(visibleTasks.map((task) => task.id)),
    [visibleTasks]
  )

  const activeSelectedIds = useMemo(
    () => Array.from(selectedIds).filter((id) => visibleTaskIdSet.has(id)),
    [selectedIds, visibleTaskIdSet]
  )

  const activeSelectedSet = useMemo(() => new Set(activeSelectedIds), [activeSelectedIds])
  const collapsedGroupSet = useMemo(() => new Set(collapsedGroups), [collapsedGroups])
  const allSelected = visibleTasks.length > 0 && activeSelectedIds.length === visibleTasks.length
  const partiallySelected =
    activeSelectedIds.length > 0 && activeSelectedIds.length < visibleTasks.length
  const hasActiveFilters = filters.search.trim().length > 0 || filters.priorities.length > 0

  useEffect(() => {
    if (activeSelectedIds.length === 0 || bulkDeleteOpen || deleteTarget) return
    function onKeyDown(event: KeyboardEvent) {
      // O Esc que cancela um arrasto já foi tratado e não deve limpar a seleção.
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      setSelectedIds(new Set())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeSelectedIds.length, bulkDeleteOpen, deleteTarget])

  function toggleGroup(key: string) {
    toggleCollapsedGroup(projectId, key)
  }

  function toggleSelect(taskId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(taskId)) next.delete(taskId)
      else next.add(taskId)
      return next
    })
  }

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(visibleTasks.map((task) => task.id)))
    }
  }

  function removeFromSelection(ids: string[]) {
    if (!ids.length) return
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const id of ids) next.delete(id)
      return next
    })
  }

  if (isPending) return <LoadingSpinner />
  if (isError && !data) return <ApiErrorState error={error} onRetry={refetch} />

  return (
    <>
      {isError && (
        <div
          role="alert"
          className="flex items-center gap-3 border-b border-border px-6 py-2 text-xs text-amber-300"
        >
          Não foi possível atualizar a lista.
          <button type="button" onClick={() => refetch()} className="underline">
            Tentar novamente
          </button>
        </div>
      )}

      {hasActiveFilters && visibleTasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <SearchX aria-hidden className="size-7 text-muted-foreground" />
          <p className="text-sm font-medium">Nenhuma tarefa encontrada</p>
          <button
            type="button"
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={() => {
              clearFilters(projectId)
              setSearch(projectId, '')
            }}
          >
            Limpar busca e filtros
          </button>
        </div>
      ) : (
        <TaskDragProvider projectId={projectId}>
          <div className="min-h-0 flex-1 overflow-auto pb-20">
            <div role="grid" aria-label="Lista de tarefas" className="min-w-[67.25rem]">
              <TaskListHeader
                allSelected={allSelected}
                partiallySelected={partiallySelected}
                hasVisibleTasks={visibleTasks.length > 0}
                onToggleAll={toggleSelectAll}
              />
              {groups.map((group) => (
                <TaskListGroup
                  key={group.key}
                  projectId={projectId}
                  group={group}
                  collapsed={collapsedGroupSet.has(group.key)}
                  onToggleCollapse={() => toggleGroup(group.key)}
                  members={members}
                  membersLoading={membersQuery.isPending}
                  membersError={membersQuery.isError}
                  onRetryMembers={() => void membersQuery.refetch()}
                  selectedIds={activeSelectedSet}
                  onToggleSelect={toggleSelect}
                  onOpenTask={(id) => navigate(`/projects/${projectId}/tasks/${id}`)}
                  onDeleteTask={(task) => setDeleteTarget(task)}
                />
              ))}
            </div>
          </div>
        </TaskDragProvider>
      )}

      <TaskListBulkBar
        projectId={projectId}
        selectedIds={activeSelectedIds}
        onClearSelection={() => setSelectedIds(new Set())}
        onRequestDelete={() => setBulkDeleteOpen(true)}
      />

      {deleteTarget && (
        <DeleteTaskDialog
          projectId={projectId}
          task={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => removeFromSelection([deleteTarget.id])}
        />
      )}

      {bulkDeleteOpen && activeSelectedIds.length > 0 && (
        <BulkDeleteTasksDialog
          projectId={projectId}
          taskIds={activeSelectedIds}
          onClose={() => setBulkDeleteOpen(false)}
          onCompleted={(deletedIds) => removeFromSelection(deletedIds)}
        />
      )}
    </>
  )
}

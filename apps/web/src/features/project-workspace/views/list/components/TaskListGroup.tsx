import { ChevronDown, ChevronRight, Plus } from 'lucide-react'
import type { ProjectMember, TaskSummary } from '@taskflow/contracts'
import { useProjectWorkspaceContext } from '@/features/project-workspace/hooks/useProjectWorkspaceContext'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import { useTaskDrop } from '@/features/tasks/dnd/useTaskDnd'
import type { TaskListGroupData, TaskListGroupKind } from '../utils/groupListTasks'
import InlineTaskCreator from './InlineTaskCreator'
import TaskListRow from './TaskListRow'
import { MemberAvatar, UNASSIGNED_ICON } from './listLayout'

interface TaskListGroupProps {
  projectId: string
  group: TaskListGroupData
  collapsed: boolean
  onToggleCollapse: () => void
  members: ProjectMember[]
  membersLoading: boolean
  membersError: boolean
  onRetryMembers: () => void
  selectedIds: ReadonlySet<string>
  onToggleSelect: (taskId: string) => void
  onOpenTask: (taskId: string) => void
  onDeleteTask: (task: TaskSummary) => void
}

function getGroupMeta(kind: TaskListGroupKind) {
  switch (kind.type) {
    case 'status':
      return {
        label: TASK_STATUS_CONFIG[kind.status].label,
        icon: <TaskStatusIcon status={kind.status} />,
      }
    case 'priority':
      return {
        label: kind.priority ? TASK_PRIORITY_CONFIG[kind.priority].label : NO_PRIORITY.label,
        icon: <TaskPriorityIcon priority={kind.priority} colored={kind.priority !== null} />,
      }
    case 'assignee':
      return {
        label: kind.member
          ? `${kind.member.first_name} ${kind.member.last_name}`.trim()
          : 'Sem responsável',
        icon: kind.member ? <MemberAvatar member={kind.member} /> : UNASSIGNED_ICON,
      }
    case 'none':
      return {
        label: 'Todas as tarefas',
        icon: null,
      }
  }
}

export default function TaskListGroup({
  projectId,
  group,
  collapsed,
  onToggleCollapse,
  members,
  membersLoading,
  membersError,
  onRetryMembers,
  selectedIds,
  onToggleSelect,
  onOpenTask,
  onDeleteTask,
}: TaskListGroupProps) {
  const { openNewTask } = useProjectWorkspaceContext()
  const { label, icon } = getGroupMeta(group.kind)
  const isGrouped = group.kind.type !== 'none'
  const isStatusGroup = group.kind.type === 'status'
  const { ref, isDropTarget } = useTaskDrop(
    group.key,
    { label, changes: { status: group.defaultStatus } },
    { disabled: !isStatusGroup }
  )

  return (
    <section
      ref={ref}
      aria-label={label}
      className={`-outline-offset-1 ${isGrouped ? 'pt-3 first:pt-1' : ''} ${isDropTarget ? 'outline outline-white/20' : ''}`}
    >
      {isGrouped && (
        <header className="flex h-10 items-center gap-2 border-b border-border/80 px-6">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            aria-label={`${collapsed ? 'Expandir' : 'Recolher'} grupo ${label}`}
            className="grid size-5 place-items-center rounded text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
          >
            {collapsed ? (
              <ChevronRight className="size-3.5" aria-hidden />
            ) : (
              <ChevronDown className="size-3.5" aria-hidden />
            )}
          </button>
          {icon}
          <h2 className="text-sm font-semibold text-foreground">{label}</h2>
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {group.tasks.length}
          </span>
          <button
            type="button"
            aria-label={`Nova tarefa em ${label}`}
            aria-haspopup="dialog"
            onClick={() => openNewTask(group.defaultStatus)}
            className="ml-0.5 grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
          >
            <Plus className="size-3.5" aria-hidden />
          </button>
        </header>
      )}

      {(!isGrouped || !collapsed) && (
        <div>
          {group.tasks.map((task) => (
            <TaskListRow
              key={task.id}
              projectId={projectId}
              task={task}
              draggable={isStatusGroup}
              members={members}
              membersLoading={membersLoading}
              membersError={membersError}
              onRetryMembers={onRetryMembers}
              selected={selectedIds.has(task.id)}
              onToggleSelect={() => onToggleSelect(task.id)}
              onOpen={() => onOpenTask(task.id)}
              onDelete={() => onDeleteTask(task)}
            />
          ))}
          <InlineTaskCreator
            projectId={projectId}
            defaultCreateInput={group.defaultCreateInput}
            groupLabel={label}
          />
        </div>
      )}
    </section>
  )
}

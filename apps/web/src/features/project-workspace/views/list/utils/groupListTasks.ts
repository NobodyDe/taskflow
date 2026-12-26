import {
  PRIORITIES,
  TASK_STATUSES,
  type CreateTaskInput,
  type Priority,
  type ProjectMember,
  type TaskStatus,
  type TaskSummary,
} from '@taskflow/contracts'
import { applyTaskFilters, type TasksViewFilterState } from '../../utils/applyTaskFilters.ts'

export type TaskListGroupKind =
  | { type: 'status'; status: TaskStatus }
  | { type: 'priority'; priority: Priority | null }
  | { type: 'assignee'; member: ProjectMember | null }
  | { type: 'none' }

export interface TaskListGroupData {
  key: string
  kind: TaskListGroupKind
  tasks: TaskSummary[]
  defaultStatus: TaskStatus
  defaultCreateInput: Partial<CreateTaskInput>
}

export interface GroupedTaskListResult {
  visibleTasks: TaskSummary[]
  groups: TaskListGroupData[]
}

function memberFullName(member: ProjectMember) {
  return `${member.first_name} ${member.last_name}`.trim()
}

export function groupListTasks(
  tasks: readonly TaskSummary[],
  filters: TasksViewFilterState,
  members: readonly ProjectMember[] = []
): GroupedTaskListResult {
  const visibleTasks = applyTaskFilters(tasks, filters)

  if (filters.groupBy === 'none') {
    return {
      visibleTasks,
      groups: [
        {
          key: 'all',
          kind: { type: 'none' },
          tasks: visibleTasks,
          defaultStatus: 'todo',
          defaultCreateInput: { status: 'todo' },
        },
      ],
    }
  }

  if (filters.groupBy === 'priority') {
    const levels: (Priority | null)[] = [...PRIORITIES, null]
    return {
      visibleTasks,
      groups: levels.map((priority) => ({
        key: priority ? `priority:${priority}` : 'priority:none',
        kind: { type: 'priority', priority },
        tasks: visibleTasks.filter((task) => task.priority === priority),
        defaultStatus: 'todo',
        defaultCreateInput: { status: 'todo', priority },
      })),
    }
  }

  if (filters.groupBy === 'assignee') {
    const memberMap = new Map<string, ProjectMember>()
    for (const member of members) {
      memberMap.set(member.id, member)
    }
    for (const task of visibleTasks) {
      if (task.assignee && !memberMap.has(task.assignee.id)) {
        memberMap.set(task.assignee.id, task.assignee)
      }
    }

    const orderedMembers = Array.from(memberMap.values()).sort((a, b) =>
      memberFullName(a).localeCompare(memberFullName(b), 'pt-BR', { sensitivity: 'base' })
    )

    const groups: TaskListGroupData[] = orderedMembers.map((member) => ({
      key: `assignee:${member.id}`,
      kind: { type: 'assignee', member },
      tasks: visibleTasks.filter((task) => task.assigned_to === member.id),
      defaultStatus: 'todo',
      defaultCreateInput: { status: 'todo', assigned_to: member.id },
    }))

    groups.push({
      key: 'assignee:unassigned',
      kind: { type: 'assignee', member: null },
      tasks: visibleTasks.filter((task) => task.assigned_to === null),
      defaultStatus: 'todo',
      defaultCreateInput: { status: 'todo', assigned_to: null },
    })

    return { visibleTasks, groups }
  }

  return {
    visibleTasks,
    groups: TASK_STATUSES.map((status) => ({
      key: `status:${status}`,
      kind: { type: 'status', status },
      tasks: visibleTasks.filter((task) => task.status === status),
      defaultStatus: status,
      defaultCreateInput: { status },
    })),
  }
}

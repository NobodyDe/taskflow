import type { CreateTaskInput, TaskStatus } from '@taskflow/contracts'

export interface NewTaskDraft extends Required<CreateTaskInput> {
  projectId: string
}

export function newTaskDraft(
  projectId: string,
  status: TaskStatus,
  dueDate: string | null = null
): NewTaskDraft {
  return {
    projectId,
    status,
    title: '',
    description_json: null,
    priority: null,
    assigned_to: null,
    due_date: dueDate,
    tag_ids: [],
  }
}

export function nextTaskDraft(draft: NewTaskDraft): NewTaskDraft {
  return {
    ...newTaskDraft(draft.projectId, draft.status),
    priority: draft.priority,
    assigned_to: draft.assigned_to,
    tag_ids: draft.tag_ids,
  }
}

export function createTaskInput(draft: NewTaskDraft): CreateTaskInput {
  return {
    title: draft.title.trim(),
    description_json: draft.description_json,
    status: draft.status,
    priority: draft.priority,
    assigned_to: draft.assigned_to,
    due_date: draft.due_date,
    tag_ids: draft.tag_ids,
  }
}

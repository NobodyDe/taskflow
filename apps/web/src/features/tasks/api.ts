import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  CreateTaskInput,
  ProjectMember,
  RichTextDoc,
  Task,
  TaskDetails,
  TaskSummary,
  TaskWithBody,
  UpdateTaskInput,
} from '@taskflow/contracts'
import { projectKeys } from '@/features/projects/api'
import { ApiError, request } from '@/lib/api-client'
import type { TaskMoveChanges } from './dnd/changedFields'

export const taskKeys = {
  all: ['tasks', 'all'] as const,
  list: (projectId: string) => ['tasks', projectId] as const,
  details: (projectId: string) => ['task-details', projectId] as const,
  detail: (projectId: string, taskId: string) => [...taskKeys.details(projectId), taskId] as const,
  members: (projectId: string) => ['project-members', projectId] as const,
}

function tasksPath(projectId: string) {
  return `/projects/${projectId}/tasks`
}

export function getAllTasks() {
  return request<TaskSummary[]>('/tasks')
}

export function useAllTasks() {
  return useQuery({
    queryKey: taskKeys.all,
    queryFn: getAllTasks,
  })
}

export function getTasks(projectId: string) {
  return request<TaskSummary[]>(tasksPath(projectId))
}

export function useTasks(projectId: string) {
  return useQuery({
    queryKey: taskKeys.list(projectId),
    queryFn: () => getTasks(projectId),
  })
}

export function getTask(projectId: string, taskId: string) {
  return request<TaskDetails>(`${tasksPath(projectId)}/${taskId}`)
}

export function useTask(projectId: string, taskId: string, enabled = true) {
  return useQuery({
    queryKey: taskKeys.detail(projectId, taskId),
    queryFn: () => getTask(projectId, taskId),
    enabled: enabled && Boolean(projectId && taskId),
  })
}

export function getProjectMembers(projectId: string) {
  return request<ProjectMember[]>(`/projects/${projectId}/members`)
}

export function useProjectMembers(projectId: string) {
  return useQuery({
    queryKey: taskKeys.members(projectId),
    queryFn: () => getProjectMembers(projectId),
    staleTime: 1000 * 60 * 10,
  })
}

export function createTask(projectId: string, input: CreateTaskInput) {
  return request<Task>(tasksPath(projectId), { method: 'POST', body: input })
}

export function updateTask(projectId: string, taskId: string, changes: UpdateTaskInput) {
  return request<TaskWithBody>(`${tasksPath(projectId)}/${taskId}`, {
    method: 'PATCH',
    body: changes,
  })
}

export function deleteTask(projectId: string, taskId: string, confirmSubtasks: boolean) {
  return request(`${tasksPath(projectId)}/${taskId}`, {
    method: 'DELETE',
    params: confirmSubtasks ? { confirmSubtasks: 'true' } : undefined,
  })
}

function useRefreshTasks(projectId: string) {
  const client = useQueryClient()
  return async (progressChanged: boolean, refetchDetails = false) => {
    await Promise.all([
      client.invalidateQueries({ queryKey: taskKeys.list(projectId) }),
      client.invalidateQueries({ queryKey: taskKeys.all }),
      client.invalidateQueries({
        queryKey: taskKeys.details(projectId),
        refetchType: refetchDetails ? 'active' : 'none',
      }),
      client.invalidateQueries({ queryKey: projectKeys.activity(projectId) }),
      progressChanged && client.invalidateQueries({ queryKey: projectKeys.all }),
    ])
  }
}

export function useCreateTask(projectId: string) {
  const refresh = useRefreshTasks(projectId)
  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(projectId, input),
    onSuccess: () => refresh(true),
  })
}

export function useUpdateTask(task: Task) {
  const refresh = useRefreshTasks(task.project_id)
  return useMutation({
    mutationFn: (changes: UpdateTaskInput) => updateTask(task.project_id, task.id, changes),
    onSuccess: (updated) => refresh((task.status === 'done') !== (updated.status === 'done'), true),
  })
}

const moveTaskKey = (scope: string) => ['move-task', scope] as const

interface MoveTaskInput {
  task: TaskSummary
  changes: TaskMoveChanges
}

export function useMoveTask(projectId?: string) {
  const client = useQueryClient()
  const mutationKey = moveTaskKey(projectId ?? 'all')

  function patchTask(targetProjectId: string, taskId: string, fields: TaskMoveChanges) {
    const updater = (tasks?: TaskSummary[]) =>
      tasks?.map((task) => (task.id === taskId ? { ...task, ...fields } : task))
    client.setQueryData<TaskSummary[]>(taskKeys.list(targetProjectId), updater)
    client.setQueryData<TaskSummary[]>(taskKeys.all, updater)
  }

  return useMutation({
    mutationKey,
    mutationFn: ({ task, changes }: MoveTaskInput) =>
      updateTask(projectId ?? task.project_id, task.id, changes),
    onMutate: async ({ task, changes }) => {
      const targetProjectId = projectId ?? task.project_id
      await Promise.all([
        client.cancelQueries({ queryKey: taskKeys.list(targetProjectId) }),
        client.cancelQueries({ queryKey: taskKeys.all }),
      ])
      patchTask(targetProjectId, task.id, changes)
    },
    onError: (_error, { task }) => {
      const targetProjectId = projectId ?? task.project_id
      const { status, priority, due_date } = task
      patchTask(targetProjectId, task.id, { status, priority, due_date })
    },
    // Só o último movimento recarrega: antes disso, a lista da API ainda não tem os demais.
    onSettled: (_data, _error, { task }) => {
      if (client.isMutating({ mutationKey }) !== 1) return
      const targetProjectId = projectId ?? task.project_id
      return Promise.all([
        client.invalidateQueries({ queryKey: taskKeys.list(targetProjectId) }),
        client.invalidateQueries({ queryKey: taskKeys.all }),
        client.invalidateQueries({ queryKey: taskKeys.details(targetProjectId), refetchType: 'none' }),
        client.invalidateQueries({ queryKey: projectKeys.activity(targetProjectId) }),
        client.invalidateQueries({ queryKey: projectKeys.all }),
      ])
    },
  })
}

const saveBodyKey = (taskId: string) => ['save-task-body', taskId] as const

export function useIsSavingTaskBody(taskId: string) {
  return useIsMutating({ mutationKey: saveBodyKey(taskId) }) > 0
}

export function useSaveTaskBody({ id, project_id }: Task) {
  const client = useQueryClient()
  const refresh = useRefreshTasks(project_id)
  const queryKey = taskKeys.detail(project_id, id)
  return useMutation({
    mutationKey: saveBodyKey(id),
    mutationFn: (description_json: RichTextDoc | null) =>
      updateTask(project_id, id, { description_json }),
    onSuccess: async (updated) => {
      // Atualiza o cache antes de recarregar: ao reabrir a tarefa, o editor já parte do texto salvo.
      await client.cancelQueries({ queryKey })
      client.setQueryData<TaskDetails>(queryKey, (old) => old && { ...old, ...updated })
      void refresh(false, true)
    },
  })
}

export function useDeleteTask(projectId: string, taskId: string) {
  const client = useQueryClient()
  const refresh = useRefreshTasks(projectId)
  return useMutation({
    mutationFn: (confirmSubtasks: boolean) => deleteTask(projectId, taskId, confirmSubtasks),
    onSuccess: () => {
      client.removeQueries({ queryKey: taskKeys.detail(projectId, taskId) })
      return refresh(true)
    },
  })
}

export interface BulkTaskMutationResult {
  succeededIds: string[]
  failedIds: string[]
  needsSubtasksConfirmation: boolean
}

export function useBulkUpdateTasks(projectId: string) {
  const refresh = useRefreshTasks(projectId)
  return useMutation({
    mutationFn: async ({
      taskIds,
      changes,
    }: {
      taskIds: string[]
      changes: UpdateTaskInput
    }): Promise<BulkTaskMutationResult> => {
      const results = await Promise.allSettled(
        taskIds.map((taskId) => updateTask(projectId, taskId, changes))
      )
      const succeededIds: string[] = []
      const failedIds: string[] = []
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          succeededIds.push(taskIds[index])
        } else {
          failedIds.push(taskIds[index])
        }
      })
      if (succeededIds.length > 0) {
        await refresh(changes.status !== undefined, true)
      }
      return { succeededIds, failedIds, needsSubtasksConfirmation: false }
    },
  })
}

export function useBulkDeleteTasks(projectId: string) {
  const client = useQueryClient()
  const refresh = useRefreshTasks(projectId)
  return useMutation({
    mutationFn: async ({
      taskIds,
      confirmSubtasks,
    }: {
      taskIds: string[]
      confirmSubtasks: boolean
    }): Promise<BulkTaskMutationResult> => {
      const results = await Promise.allSettled(
        taskIds.map((taskId) => deleteTask(projectId, taskId, confirmSubtasks))
      )
      const succeededIds: string[] = []
      const failedIds: string[] = []
      let needsSubtasksConfirmation = false

      results.forEach((result, index) => {
        const taskId = taskIds[index]
        if (result.status === 'fulfilled') {
          succeededIds.push(taskId)
          client.removeQueries({ queryKey: taskKeys.detail(projectId, taskId) })
        } else {
          failedIds.push(taskId)
          const err = result.reason
          if (
            err instanceof ApiError &&
            err.status === 409 &&
            (err.data as { code?: string } | null)?.code === 'SUBTASKS_CONFIRMATION_REQUIRED'
          ) {
            needsSubtasksConfirmation = true
          }
        }
      })

      if (succeededIds.length > 0) {
        await refresh(true)
      }
      return { succeededIds, failedIds, needsSubtasksConfirmation }
    },
  })
}

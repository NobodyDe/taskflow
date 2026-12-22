import { useState, type FormEvent } from 'react'
import { Paperclip, Trash2 } from 'lucide-react'
import { Dialog } from 'radix-ui'
import {
  PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskDetails,
  type UpdateTaskInput,
} from '@taskflow/contracts'
import { useProjectMembers, useUpdateTask } from '@/features/tasks/api'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import TaskTagPicker from '@/features/tasks/components/TaskTagPicker'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import { ApiError } from '@/lib/api-client'
import { parseApiDate } from '@/lib/date/parseApiDate'
import { TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'

interface TaskEditorProps {
  task: TaskDetails
  onClose: () => void
  onDelete: (task: Task) => void
}

function updateError(error: unknown) {
  if (error instanceof ApiError) {
    const body = error.data as { message?: string; blockers?: { title: string }[] } | null
    if (body?.blockers?.length)
      return `Conclua primeiro as tarefas bloqueadoras — ${body.blockers.map((b) => b.title).join(', ')}.`
    if (typeof body?.message === 'string') return body.message
  }
  return 'Não foi possível salvar as alterações. Tente novamente.'
}

const fieldClass =
  'mt-1.5 w-full min-w-0 rounded-lg border border-white/10 bg-[#242527] px-2.5 py-2 text-sm text-foreground outline-none focus:border-indigo-400 [color-scheme:dark]'

export default function TaskEditor({ task, onClose, onDelete }: TaskEditorProps) {
  const members = useProjectMembers(task.project_id)
  const update = useUpdateTask(task)
  const [tagsOpen, setTagsOpen] = useState(false)
  const [changes, setChanges] = useState<UpdateTaskInput>({})
  const original = { ...task, tag_ids: task.tags.map((tag) => tag.id) }
  const draft = { ...original, ...changes }
  const dirty = Object.keys(changes).some(
    (key) => draft[key as keyof UpdateTaskInput] !== original[key as keyof UpdateTaskInput]
  )

  function changeTags(ids: string[]) {
    const next = { ...changes }
    if (ids.length === task.tags.length && task.tags.every((tag) => ids.includes(tag.id))) {
      delete next.tag_ids
    } else {
      next.tag_ids = ids
    }
    setChanges(next)
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!dirty || update.isPending || !draft.title.trim()) return
    update.mutate(changes, { onSuccess: onClose })
  }

  return (
    <form onSubmit={save}>
      <fieldset
        disabled={update.isPending}
        className="grid min-w-0 gap-6 p-5 sm:grid-cols-[minmax(0,1fr)_13rem]"
      >
        <div className="min-w-0 space-y-4">
          <label className="block text-xs text-zinc-400">
            Título
            <input
              value={draft.title}
              required
              maxLength={80}
              onChange={(event) => setChanges({ ...changes, title: event.target.value })}
              className="mt-1.5 block w-full border-b border-white/10 bg-transparent pb-2 text-lg font-semibold text-foreground outline-none focus:border-indigo-400"
            />
          </label>
          <label className="block text-xs text-zinc-400">
            Descrição
            <textarea
              value={draft.description ?? ''}
              rows={5}
              placeholder="Adicionar descrição…"
              onChange={(event) =>
                setChanges({ ...changes, description: event.target.value || null })
              }
              className={`${fieldClass} resize-y leading-relaxed`}
            />
          </label>
          <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-400">
            <TaskTagPicker
              projectId={task.project_id}
              open={tagsOpen}
              onOpenChange={setTagsOpen}
              initialTags={task.tags}
              value={draft.tag_ids}
              onChange={changeTags}
            />
          </div>
          {[
            { label: 'Subtarefas', items: task.subtasks },
            { label: 'Bloqueada por', items: task.blocked_by },
          ].map(
            ({ label, items }) =>
              items.length > 0 && (
                <section key={label} className="space-y-2">
                  <h3 className="text-xs text-zinc-400">{label}</h3>
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-2 text-sm wrap-anywhere">
                      <TaskStatusIcon status={item.status} />
                      <span className="sr-only">{TASK_STATUS_CONFIG[item.status].label}</span>
                      {item.title}
                    </div>
                  ))}
                </section>
              )
          )}
          {task.attachments.map((file) => (
            <div className="flex items-center gap-2 text-sm wrap-anywhere" key={file.id}>
              <Paperclip className="size-4 shrink-0 text-zinc-400" />
              {file.original_name}
            </div>
          ))}
          <p className="text-xs text-zinc-400">
            Criada em {parseApiDate(task.created_at).toLocaleDateString('pt-BR')}
            {task.completed_at && (
              <> · Concluída em {parseApiDate(task.completed_at).toLocaleDateString('pt-BR')}</>
            )}
          </p>
        </div>
        <div className="space-y-4 text-xs text-zinc-400">
          <label className="block">
            Status
            <span className="relative block">
              <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2">
                <TaskStatusIcon status={draft.status} />
              </span>
              <select
                className={`${fieldClass} pl-8`}
                value={draft.status}
                onChange={(event) =>
                  setChanges({ ...changes, status: event.target.value as Task['status'] })
                }
              >
                {TASK_STATUSES.map((status) => (
                  <option value={status} key={status}>
                    {TASK_STATUS_CONFIG[status].label}
                  </option>
                ))}
              </select>
            </span>
          </label>
          <label className="block">
            Prioridade
            <select
              className={fieldClass}
              value={draft.priority ?? ''}
              onChange={(event) =>
                setChanges({
                  ...changes,
                  priority: (event.target.value || null) as Task['priority'],
                })
              }
            >
              <option value="">Sem prioridade</option>
              {PRIORITIES.map((priority) => (
                <option value={priority} key={priority}>
                  {TASK_PRIORITY_CONFIG[priority].label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            Responsável
            <select
              className={fieldClass}
              value={draft.assigned_to ?? ''}
              disabled={!members.data}
              onChange={(event) =>
                setChanges({ ...changes, assigned_to: event.target.value || null })
              }
            >
              <option value="">Sem responsável</option>
              {task.assignee &&
                !members.data?.some((member) => member.id === task.assignee?.id) && (
                  <option value={task.assignee.id}>
                    {task.assignee.first_name} {task.assignee.last_name}
                  </option>
                )}
              {members.data?.map((member) => (
                <option value={member.id} key={member.id}>
                  {member.first_name} {member.last_name}
                </option>
              ))}
            </select>
          </label>
          {members.isError && (
            <button type="button" className="underline" onClick={() => members.refetch()}>
              Tentar carregar membros novamente
            </button>
          )}
          <label className="block">
            Prazo
            <input
              type="date"
              className={fieldClass}
              value={draft.due_date ?? ''}
              onChange={(event) => setChanges({ ...changes, due_date: event.target.value || null })}
            />
          </label>
        </div>
      </fieldset>
      {update.isError && (
        <p role="alert" className="px-5 pb-4 text-sm text-red-300">
          {updateError(update.error)}
        </p>
      )}
      <footer className="flex items-center justify-end gap-3 border-t border-white/8 p-4 text-sm">
        <button
          className="mr-auto flex items-center gap-2 rounded-lg px-2 py-1.5 text-red-400 hover:bg-red-500/10"
          type="button"
          disabled={update.isPending}
          onClick={() => onDelete(task)}
        >
          <Trash2 size={15} />
          Excluir
        </button>
        <Dialog.Close disabled={update.isPending} className="text-zinc-400 hover:text-white">
          Cancelar
        </Dialog.Close>
        <button
          disabled={!dirty || !draft.title.trim() || update.isPending}
          className="rounded-lg bg-[#5e6ad2] px-4 py-2 font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {update.isPending ? 'Salvando…' : 'Salvar'}
        </button>
      </footer>
    </form>
  )
}

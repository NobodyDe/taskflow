import { useMemo, useState } from 'react'
import {
  Asterisk,
  CalendarDays,
  Check,
  CircleUserRound,
  Link2,
  PanelRightClose,
  Trash2,
  X,
} from 'lucide-react'
import { Popover } from 'radix-ui'
import { Link } from 'react-router'
import {
  PRIORITIES,
  TASK_STATUSES,
  type Project,
  type ProjectMember,
  type TaskDetails,
  type UpdateTaskInput,
} from '@taskflow/contracts'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import TaskTagPicker from '@/features/tasks/components/TaskTagPicker'
import TaskPicker from '@/features/tasks/components/create/TaskPicker'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import { getTaskDueState, parseTaskDueDate } from '@/features/tasks/utils/getTaskDueState'
import { formatShortDate } from '@/lib/date/formatShortDate'

interface TaskDetailSidebarProps {
  task: TaskDetails
  project?: Project
  members: ProjectMember[]
  membersLoading: boolean
  membersError: boolean
  onRetryMembers: () => void
  isSaving: boolean
  onUpdate: (changes: UpdateTaskInput) => void
  onDelete: () => void
  onCloseSidebar: () => void
}

const rowTriggerClass =
  'flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.05] data-[state=open]:bg-white/[0.06] disabled:opacity-60'

function MemberAvatar({ member }: { member: ProjectMember }) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: member.color_hex }}
      className="grid size-4 shrink-0 place-items-center rounded-full text-[9px] font-semibold text-white"
    >
      {member.initials}
    </span>
  )
}

const unassignedIcon = (
  <CircleUserRound className="size-4 shrink-0 text-zinc-500" strokeDasharray="3 3" aria-hidden />
)

const statusOptions = TASK_STATUSES.map((value, index) => ({
  value,
  label: TASK_STATUS_CONFIG[value].label,
  number: index + 1,
  icon: <TaskStatusIcon status={value} />,
}))

const priorityOptions = [null, ...PRIORITIES].map((value, number) => ({
  value,
  label: value ? TASK_PRIORITY_CONFIG[value].label : NO_PRIORITY.label,
  number,
  icon: <TaskPriorityIcon priority={value} colored={value !== null} />,
}))

export default function TaskDetailSidebar({
  task,
  project,
  members,
  membersLoading,
  membersError,
  onRetryMembers,
  isSaving,
  onUpdate,
  onDelete,
  onCloseSidebar,
}: TaskDetailSidebarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const tagIds = useMemo(() => task.tags.map((tag) => tag.id), [task.tags])
  const memberOptions = useMemo(() => {
    const list = [...members]
    if (task.assignee && !list.some((member) => member.id === task.assignee?.id)) {
      list.unshift(task.assignee)
    }
    return [
      { value: null, label: 'Sem responsável', number: 0, icon: unassignedIcon },
      ...list.map((member, index) => ({
        value: member.id,
        label: `${member.first_name} ${member.last_name}`.trim(),
        number: index + 1,
        icon: <MemberAvatar member={member} />,
      })),
    ]
  }, [members, task.assignee])

  const due = task.due_date ? parseTaskDueDate(task.due_date) : null
  const dueState = getTaskDueState(due, task.status)
  const isUrgentDue = dueState === 'overdue' || dueState === 'due_soon'

  function menuProps(name: string) {
    return {
      open: openMenu === name,
      onOpenChange: (open: boolean) => setOpenMenu(open ? name : null),
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <aside
      id="task-detail-sidebar"
      aria-label="Propriedades da tarefa"
      className="flex w-full shrink-0 flex-col border-t border-white/[0.08] px-6 py-5 lg:w-72 lg:overflow-y-auto lg:border-t-0 lg:border-l"
    >
      <div className="mb-6 flex items-center justify-between gap-2">
        <span className="text-xs text-zinc-500" role="status" aria-live="polite">
          {isSaving ? 'Salvando…' : ''}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={copyLink}
            aria-label={copied ? 'Link copiado' : 'Copiar link da tarefa'}
            title={copied ? 'Link copiado!' : 'Copiar link da tarefa'}
            className="grid size-8 place-items-center rounded-full border border-white/[0.08] bg-white/[0.02] text-zinc-400 transition-colors hover:border-white/15 hover:bg-white/[0.06] hover:text-zinc-100"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-400" aria-hidden />
            ) : (
              <Link2 className="size-3.5" aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={isSaving}
            aria-label={`Excluir tarefa ${task.title}`}
            title="Excluir tarefa"
            className="grid size-8 place-items-center rounded-full border border-white/[0.08] bg-white/[0.02] text-zinc-400 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
          >
            <Trash2 className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onCloseSidebar}
            aria-expanded
            aria-controls="task-detail-sidebar"
            aria-label="Ocultar propriedades"
            title="Ocultar propriedades"
            className="grid size-8 place-items-center rounded-full border border-white/[0.08] bg-white/[0.02] text-zinc-400 transition-colors hover:border-white/15 hover:bg-white/[0.06] hover:text-zinc-100"
          >
            <PanelRightClose className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <section className="space-y-1.5">
          <h2 className="px-2 text-xs font-medium text-zinc-500">Propriedades</h2>

          <div className="space-y-0.5">
            <TaskPicker
              {...menuProps('status')}
              name="Status"
              placeholder="Alterar status…"
              value={task.status}
              options={statusOptions}
              disabled={isSaving}
              triggerClassName={rowTriggerClass}
              onSelect={(status) => {
                if (status !== task.status) onUpdate({ status })
              }}
            >
              <TaskStatusIcon status={task.status} />
              <span className="truncate">{TASK_STATUS_CONFIG[task.status].label}</span>
            </TaskPicker>

            <TaskPicker
              {...menuProps('priority')}
              name="Prioridade"
              placeholder="Definir prioridade…"
              value={task.priority}
              options={priorityOptions}
              disabled={isSaving}
              triggerClassName={rowTriggerClass}
              onSelect={(priority) => {
                if (priority !== task.priority) onUpdate({ priority })
              }}
            >
              <TaskPriorityIcon priority={task.priority} colored={task.priority !== null} />
              <span className={task.priority ? 'truncate' : 'truncate text-zinc-400'}>
                {task.priority ? TASK_PRIORITY_CONFIG[task.priority].label : NO_PRIORITY.label}
              </span>
            </TaskPicker>

            <TaskPicker
              {...menuProps('assignee')}
              name="Responsável"
              placeholder="Atribuir a…"
              value={task.assigned_to}
              options={memberOptions}
              disabled={isSaving}
              triggerClassName={rowTriggerClass}
              onSelect={(assigned_to) => {
                if (assigned_to !== task.assigned_to) onUpdate({ assigned_to })
              }}
              feedback={
                membersLoading ? (
                  <p role="status" className="p-3 text-xs text-zinc-400">
                    Carregando membros…
                  </p>
                ) : (
                  membersError && (
                    <div role="alert" className="p-3 text-xs text-zinc-400">
                      Não foi possível buscar os membros.{' '}
                      <button type="button" className="underline" onClick={onRetryMembers}>
                        Tentar novamente
                      </button>
                    </div>
                  )
                )
              }
            >
              {task.assignee ? (
                <>
                  <MemberAvatar member={task.assignee} />
                  <span className="truncate">
                    {`${task.assignee.first_name} ${task.assignee.last_name}`.trim()}
                  </span>
                </>
              ) : (
                <>
                  {unassignedIcon}
                  <span className="truncate text-zinc-400">Sem responsável</span>
                </>
              )}
            </TaskPicker>

            <Popover.Root {...menuProps('due')}>
              <Popover.Trigger
                type="button"
                disabled={isSaving}
                aria-label="Definir prazo"
                className={rowTriggerClass}
              >
                <CalendarDays
                  aria-hidden
                  className={`size-4 shrink-0 ${isUrgentDue ? 'text-red-400' : 'text-zinc-400'}`}
                />
                <span
                  className={
                    due
                      ? isUrgentDue
                        ? 'truncate text-red-400'
                        : 'truncate'
                      : 'truncate text-zinc-400'
                  }
                >
                  {due ? formatShortDate(due) : 'Definir prazo'}
                </span>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="start"
                  sideOffset={5}
                  collisionPadding={8}
                  className="z-[60] w-60 rounded-xl border border-[#343436] bg-[#212123] p-3 text-sm text-zinc-100 shadow-xl"
                >
                  <label className="block text-xs font-medium text-zinc-400">
                    Prazo
                    <input
                      type="date"
                      value={task.due_date ?? ''}
                      onChange={(event) => {
                        const next = event.target.value || null
                        if (next !== task.due_date) {
                          onUpdate({ due_date: next })
                        }
                        setOpenMenu(null)
                      }}
                      className="mt-2 block w-full rounded-lg border border-white/10 bg-[#2a2b2d] px-2.5 py-1.5 text-sm text-zinc-100 outline-none focus:border-indigo-400 [color-scheme:dark]"
                    />
                  </label>
                  {task.due_date && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdate({ due_date: null })
                        setOpenMenu(null)
                      }}
                      className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-200"
                    >
                      <X className="size-3.5" aria-hidden />
                      Remover prazo
                    </button>
                  )}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="px-2 text-xs font-medium text-zinc-500">Tags</h2>
          <div className="flex flex-wrap items-center gap-1.5 px-2">
            <TaskTagPicker
              projectId={task.project_id}
              initialTags={task.tags}
              value={tagIds}
              variant="sidebar"
              disabled={isSaving}
              {...menuProps('tags')}
              onChange={(ids) => onUpdate({ tag_ids: ids })}
            />
          </div>
        </section>

        <section className="space-y-1.5">
          <h2 className="px-2 text-xs font-medium text-zinc-500">Projeto</h2>
          <Link
            to={`/projects/${task.project_id}/board`}
            className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.05]"
          >
            <Asterisk
              aria-hidden
              className="size-4 shrink-0"
              strokeWidth={3.5}
              style={{ color: project?.color_hex ?? '#a1a1aa' }}
            />
            <span className="truncate">{project?.name ?? 'Voltar ao projeto'}</span>
          </Link>
        </section>
      </div>
    </aside>
  )
}

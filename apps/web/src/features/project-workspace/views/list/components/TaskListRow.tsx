import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  GripVertical,
  Link2,
  MessageSquare,
  MoreHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { Popover } from 'radix-ui'
import type { ProjectMember, TaskSummary, UpdateTaskInput } from '@taskflow/contracts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useUpdateTask } from '@/features/tasks/api'
import TaskPriorityIcon from '@/features/tasks/components/TaskPriorityIcon'
import TaskStatusIcon from '@/features/tasks/components/TaskStatusIcon'
import TaskTagPicker from '@/features/tasks/components/TaskTagPicker'
import TaskPicker from '@/features/tasks/components/create/TaskPicker'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '@/features/tasks/constants/taskPriority'
import { TASK_STATUS_CONFIG } from '@/features/tasks/constants/taskStatus'
import { useTaskDrag } from '@/features/tasks/dnd/useTaskDnd'
import { getTaskDueState, parseTaskDueDate } from '@/features/tasks/utils/getTaskDueState'
import { formatShortDate } from '@/lib/date/formatShortDate'
import ListCheckbox from './ListCheckbox'
import {
  LIST_GRID_COLS,
  MemberAvatar,
  PRIORITY_PICKER_OPTIONS,
  STATUS_PICKER_OPTIONS,
  UNASSIGNED_ICON,
} from './listLayout'

interface TaskListRowProps {
  projectId: string
  task: TaskSummary
  draggable: boolean
  members: ProjectMember[]
  membersLoading: boolean
  membersError: boolean
  onRetryMembers: () => void
  selected: boolean
  onToggleSelect: () => void
  onOpen: () => void
  onDelete: () => void
}

const cellTriggerClass =
  'inline-flex h-7 max-w-full items-center gap-1.5 rounded-md px-1.5 text-left text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.06] data-[state=open]:bg-white/[0.08] disabled:opacity-50'

export default function TaskListRow({
  projectId,
  task,
  draggable,
  members,
  membersLoading,
  membersError,
  onRetryMembers,
  selected,
  onToggleSelect,
  onOpen,
  onDelete,
}: TaskListRowProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const update = useUpdateTask(task)
  const { ref, handleRef, isDragSource } = useTaskDrag(task, { disabled: !draggable })

  const tagIds = useMemo(() => task.tags.map((tag) => tag.id), [task.tags])

  const memberOptions = useMemo(() => {
    const list = [...members]
    if (task.assignee && !list.some((member) => member.id === task.assignee?.id)) {
      list.unshift(task.assignee)
    }
    return [
      { value: null, label: 'Sem responsável', number: 0, icon: UNASSIGNED_ICON },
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

  function applyUpdate(changes: UpdateTaskInput) {
    update.mutate(changes)
  }

  async function copyLink() {
    const url = `${window.location.origin}/projects/${projectId}/tasks/${task.id}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      ref={ref}
      role="row"
      aria-selected={selected}
      className={`group/row relative ${LIST_GRID_COLS} min-h-[42px] border-b border-border/60 px-6 py-1 transition-colors hover:bg-white/[0.025] ${
        isDragSource
          ? 'bg-task-card shadow-2xl outline outline-white/15'
          : selected
            ? 'bg-white/[0.045]'
            : ''
      }`}
    >
      <div role="gridcell" className="flex items-center">
        {draggable && (
          <button
            ref={handleRef}
            type="button"
            aria-label={`Mover tarefa ${task.title}`}
            title="Arrastar para outro status"
            className={`absolute left-1 grid h-7 w-5 cursor-grab place-items-center rounded text-muted-foreground transition-opacity hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring ${
              isDragSource
                ? ''
                : '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/row:opacity-100'
            }`}
          >
            <GripVertical className="size-4" aria-hidden />
          </button>
        )}
        <ListCheckbox
          checked={selected}
          ariaLabel={`Selecionar tarefa ${task.title}`}
          onChange={onToggleSelect}
        />
      </div>

      <div role="gridcell" className="flex min-w-0 items-center gap-2 pr-2">
        <button
          type="button"
          onClick={onOpen}
          className="min-w-0 truncate text-left text-[13px] font-medium text-foreground transition-colors hover:text-white focus-visible:underline focus-visible:outline-none"
        >
          {task.title}
        </button>
        {task.comments > 0 && (
          <span
            className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums"
            title={`${task.comments} ${task.comments === 1 ? 'comentário' : 'comentários'}`}
          >
            <MessageSquare className="size-3.5" aria-hidden />
            {task.comments}
          </span>
        )}
        {update.isError && (
          <span role="alert" className="shrink-0 text-[11px] text-red-400">
            Erro ao salvar
          </span>
        )}
      </div>

      <div role="gridcell" className="min-w-0">
        <TaskPicker
          {...menuProps('status')}
          name="Status"
          placeholder="Alterar status…"
          value={task.status}
          options={STATUS_PICKER_OPTIONS}
          disabled={update.isPending}
          triggerClassName={cellTriggerClass}
          onSelect={(status) => {
            if (status !== task.status) applyUpdate({ status })
          }}
        >
          <TaskStatusIcon status={task.status} />
          <span className="truncate">{TASK_STATUS_CONFIG[task.status].label}</span>
        </TaskPicker>
      </div>

      <div role="gridcell" className="min-w-0">
        <TaskPicker
          {...menuProps('assignee')}
          name="Responsável"
          placeholder="Atribuir a…"
          value={task.assigned_to}
          options={memberOptions}
          disabled={update.isPending}
          triggerClassName={cellTriggerClass}
          onSelect={(assigned_to) => {
            if (assigned_to !== task.assigned_to) applyUpdate({ assigned_to })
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
              {UNASSIGNED_ICON}
              <span className="truncate text-muted-foreground">Sem responsável</span>
            </>
          )}
        </TaskPicker>
      </div>

      <div role="gridcell" className="min-w-0">
        <TaskPicker
          {...menuProps('priority')}
          name="Prioridade"
          placeholder="Definir prioridade…"
          value={task.priority}
          options={PRIORITY_PICKER_OPTIONS}
          disabled={update.isPending}
          triggerClassName={cellTriggerClass}
          onSelect={(priority) => {
            if (priority !== task.priority) applyUpdate({ priority })
          }}
        >
          <TaskPriorityIcon
            priority={task.priority}
            colored={task.priority !== null}
            className="size-3.5"
          />
          <span className={task.priority ? 'truncate' : 'truncate text-muted-foreground'}>
            {task.priority ? TASK_PRIORITY_CONFIG[task.priority].label : NO_PRIORITY.label}
          </span>
        </TaskPicker>
      </div>

      <div role="gridcell" className="min-w-0">
        <Popover.Root {...menuProps('due')}>
          <Popover.Trigger
            type="button"
            disabled={update.isPending}
            aria-label={`Definir prazo de ${task.title}`}
            className={cellTriggerClass}
          >
            <CalendarDays
              aria-hidden
              className={`size-3.5 shrink-0 ${
                due ? (isUrgentDue ? 'text-red-400' : 'text-zinc-400') : 'text-zinc-500'
              }`}
            />
            <span
              className={
                due
                  ? isUrgentDue
                    ? 'truncate text-red-400'
                    : 'truncate text-zinc-200'
                  : 'truncate text-muted-foreground'
              }
            >
              {due ? formatShortDate(due) : 'Sem prazo'}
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
                      applyUpdate({ due_date: next })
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
                    applyUpdate({ due_date: null })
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

      <div role="gridcell" className="flex min-w-0 flex-wrap items-center gap-1">
        <TaskTagPicker
          projectId={projectId}
          initialTags={task.tags}
          value={tagIds}
          variant="list"
          disabled={update.isPending}
          {...menuProps('tags')}
          onChange={(ids) => applyUpdate({ tag_ids: ids })}
        />
      </div>

      <div role="gridcell" className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Mais ações para ${task.title}`}
              className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground data-[state=open]:bg-white/[0.08] data-[state=open]:text-foreground"
            >
              <MoreHorizontal className="size-4" aria-hidden />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onSelect={onOpen}>
              <ArrowUpRight className="size-3.5" aria-hidden />
              Abrir detalhes
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={copyLink}>
              {copied ? (
                <Check className="size-3.5 text-emerald-400" aria-hidden />
              ) : (
                <Link2 className="size-3.5" aria-hidden />
              )}
              {copied ? 'Link copiado' : 'Copiar link'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={onDelete}>
              <Trash2 className="size-3.5" aria-hidden />
              Excluir tarefa
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

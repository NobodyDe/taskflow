import { useMemo } from 'react'
import { Asterisk, CircleUserRound, Tag, Zap } from 'lucide-react'
import {
  PRIORITIES,
  TASK_STATUSES,
  type Priority,
  type Project,
  type ProjectMember,
} from '@taskflow/contracts'
import { useAuthStore } from '@/stores/useAuthStore'
import { useProjectMembers } from '../../api'
import { NO_PRIORITY, TASK_PRIORITY_CONFIG } from '../../constants/taskPriority'
import { TASK_STATUS_CONFIG } from '../../constants/taskStatus'
import TaskStatusIcon from '../TaskStatusIcon'
import TaskPicker from './TaskPicker'
import TaskOptions from './TaskOptions'
import type { NewTaskDraft } from './taskDraft'

interface TaskPropertiesProps {
  draft: NewTaskDraft
  projects: Project[]
  onChange: (changes: Partial<NewTaskDraft>) => void
  menu: string | null
  setMenu: (menu: string | null) => void
}

function Avatar({ member }: { member: ProjectMember }) {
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

function PriorityIcon({ priority }: { priority: Priority | null }) {
  const level = priority === 'high' ? 3 : priority === 'medium' ? 2 : 1
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      fill="currentColor"
      className="size-4 shrink-0 text-[#a1a2a4]"
    >
      {!priority ? (
        <path stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2" d="M1.5 8h13" />
      ) : priority === 'critical' ? (
        <path
          fillRule="evenodd"
          d="M3.5.5h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3ZM7 3.5l.3 6h1.4l.3-6Zm0 7v2h2v-2Z"
        />
      ) : (
        [0, 1, 2].map((i) => (
          <rect
            key={i}
            x={1 + 5.5 * i}
            y={8 - 3.5 * i}
            width="3.4"
            height={6 + 3.5 * i}
            rx=".8"
            opacity={i < level ? 1 : 0.35}
          />
        ))
      )}
    </svg>
  )
}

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
  icon: <PriorityIcon priority={value} />,
}))
const unassignedIcon = (
  <CircleUserRound className="size-4 shrink-0 text-[#a1a2a4]" strokeDasharray="3 3" aria-hidden />
)

export default function TaskProperties({
  draft,
  projects,
  onChange,
  menu,
  setMenu,
}: TaskPropertiesProps) {
  const { projectId, status, priority, assigned_to, due_date } = draft
  const userId = useAuthStore((state) => state.user?.id)
  const members = useProjectMembers(projectId)
  const currentUser = members.data?.find((member) => member.id === userId)
  const assignee = members.data?.find((member) => member.id === assigned_to)
  const memberOptions = useMemo(
    () => [
      { value: null, label: 'Sem responsável', number: 0, icon: unassignedIcon },
      ...(members.data ?? []).map((member, index) => ({
        value: member.id,
        label: `${member.first_name} ${member.last_name}`,
        number: index + 1,
        icon: <Avatar member={member} />,
      })),
    ],
    [members.data]
  )
  const project = projects.find((item) => item.id === projectId)
  const projectOptions = useMemo(
    () =>
      projects
        .map((item) => ({
          value: item.id,
          label: item.name,
          group: item.id === projectId ? undefined : 'Outros projetos',
          icon: (
            <Asterisk
              aria-hidden
              className="size-4 shrink-0"
              strokeWidth={4}
              style={{ color: item.color_hex }}
            />
          ),
        }))
        .sort((a, b) => Number(b.value === projectId) - Number(a.value === projectId)),
    [projects, projectId]
  )

  function picker(shortcut: string) {
    return {
      shortcut,
      open: menu === shortcut,
      onOpenChange: (open: boolean) => setMenu(open ? shortcut : null),
    }
  }

  return (
    <>
      <div className="flex min-h-[27px] items-center gap-2 pl-2 text-[14px] font-medium text-[#9b9c9f]">
        {currentUser && !assigned_to && (
          <>
            <Zap aria-hidden className="mr-1 size-3.5 shrink-0" strokeWidth={2.3} />
            <span className="shrink-0">Sugestões rápidas</span>
            <button
              type="button"
              onClick={() => onChange({ assigned_to: currentUser.id })}
              className="inline-flex h-[27px] min-w-0 items-center gap-1 rounded-full border border-dashed border-[#404457] px-2 font-semibold text-[#dedee0] hover:bg-white/5"
            >
              <Avatar member={currentUser} />
              <span className="truncate">{currentUser.first_name}</span>
            </button>
          </>
        )}
      </div>
      <div className="mt-[14px] flex flex-wrap items-center gap-[7px] text-sm font-medium tracking-[-0.015em] text-[#9b9c9f]">
        <TaskPicker
          {...picker('S')}
          name="Status"
          placeholder="Alterar status…"
          value={status}
          options={statusOptions}
          onSelect={(value) => onChange({ status: value })}
        >
          <TaskStatusIcon status={status} />
          <span className="font-semibold text-[#dedee0]">{TASK_STATUS_CONFIG[status].label}</span>
        </TaskPicker>
        <TaskPicker
          {...picker('P')}
          name="Prioridade"
          placeholder="Definir prioridade…"
          value={priority}
          options={priorityOptions}
          onSelect={(value) => onChange({ priority: value })}
        >
          <PriorityIcon priority={priority} />
          {priority ? (
            <span className="font-semibold text-[#dedee0]">
              {TASK_PRIORITY_CONFIG[priority].label}
            </span>
          ) : (
            'Prioridade'
          )}
        </TaskPicker>
        <TaskPicker
          {...picker('A')}
          name="Responsável"
          placeholder="Atribuir a…"
          value={assigned_to}
          options={memberOptions}
          onSelect={(value) => onChange({ assigned_to: value })}
          feedback={
            members.isPending ? (
              <p role="status" className="p-3 text-zinc-400">
                Carregando membros…
              </p>
            ) : (
              members.isError && (
                <div role="alert" className="p-3 text-xs text-zinc-400">
                  Não foi possível buscar os membros.{' '}
                  <button type="button" className="underline" onClick={() => members.refetch()}>
                    Tentar novamente
                  </button>
                </div>
              )
            )
          }
        >
          {assignee ? (
            <>
              <Avatar member={assignee} />
              <span className="max-w-40 truncate font-semibold text-[#dedee0]">
                {assignee.first_name}
              </span>
            </>
          ) : (
            <>{unassignedIcon}Responsável</>
          )}
        </TaskPicker>
        <TaskPicker
          {...picker('Shift+P')}
          wide
          name="Projeto"
          placeholder="Selecionar projeto…"
          value={projectId}
          options={projectOptions}
          onSelect={(value) => {
            if (value !== projectId) onChange({ projectId: value, assigned_to: null })
          }}
        >
          <Asterisk aria-hidden className="size-4 shrink-0" strokeWidth={4} />
          <span className="max-w-48 truncate font-semibold text-[#dedee0]">
            {project?.name ?? 'Escolher projeto'}
          </span>
        </TaskPicker>
        <button
          type="button"
          disabled
          title="Tags em breve"
          aria-label="Tags em breve"
          className="inline-flex h-[27px] items-center gap-1 rounded-full bg-[#2a2b2d] px-2"
        >
          <Tag aria-hidden className="size-3.5 -rotate-45" /> Tags
        </button>
        <TaskOptions dueDate={due_date} onChange={(value) => onChange({ due_date: value })} />
      </div>
    </>
  )
}

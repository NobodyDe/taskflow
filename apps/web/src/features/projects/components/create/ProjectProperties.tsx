import { CircleUserRound, Users } from 'lucide-react'
import { PROJECT_STATUSES, type ProjectMember } from '@taskflow/contracts'
import { useCreateUserTag, useUserTags } from '@/features/tags/api'
import TagPicker from '@/features/tags/components/TagPicker'
import CommentAvatar from '@/features/tasks/components/comments/CommentAvatar'
import TaskDueDatePicker from '@/features/tasks/components/create/TaskDueDatePicker'
import TaskPicker from '@/features/tasks/components/create/TaskPicker'
import { useUsers } from '@/features/users/api'
import { useAuthStore } from '@/stores/useAuthStore'
import { PROJECT_STATUS } from '../../constants/projectStatus'
import ProjectStatusIcon from '../shared/ProjectStatusIcon'
import { selectedMemberIds, toggleMember, type ProjectDraft } from './projectDraft'

const MAX_AVATARS = 3

interface ProjectPropertiesProps {
  draft: ProjectDraft
  onChange: (changes: Partial<ProjectDraft>) => void
  menu: string | null
  setMenu: (menu: string | null) => void
}

const statusOptions = PROJECT_STATUSES.map((value, index) => ({
  value,
  label: PROJECT_STATUS[value].label,
  number: index + 1,
  icon: <ProjectStatusIcon status={value} />,
}))
const noLeadIcon = <CircleUserRound className="size-4 shrink-0" strokeDasharray="3 3" aria-hidden />

function Avatar({ person }: { person: ProjectMember }) {
  return <CommentAvatar initials={person.initials} color={person.color_hex} />
}

export default function ProjectProperties({
  draft,
  onChange,
  menu,
  setMenu,
}: ProjectPropertiesProps) {
  const userId = useAuthStore((state) => state.user?.id) ?? ''
  const users = useUsers()
  const tags = useUserTags(menu === 'L')
  const createTag = useCreateUserTag()
  const people = users.data ?? []
  const lead = people.find((person) => person.id === draft.lead_id)
  const memberIds = selectedMemberIds(draft, userId)
  const members = people.filter((person) => memberIds.includes(person.id))

  function picker(shortcut: string) {
    return {
      shortcut,
      open: menu === shortcut,
      onOpenChange: (open: boolean) => setMenu(open ? shortcut : null),
    }
  }

  function personOption(person: ProjectMember, role?: string) {
    const name = `${person.first_name} ${person.last_name}`
    return {
      value: person.id,
      label: role ? `${name} (${role})` : name,
      detail: person.position,
      icon: <Avatar person={person} />,
    }
  }

  // Diz por que essas pessoas não podem ser desmarcadas.
  function memberRole(id: string) {
    if (id === userId) return 'você'
    return id === draft.lead_id ? 'líder' : undefined
  }

  const usersFeedback = users.isPending ? (
    <p role="status" className="p-3 text-sm text-zinc-400">
      Carregando pessoas…
    </p>
  ) : (
    users.isError && (
      <div role="alert" className="p-3 text-sm text-zinc-400">
        Não foi possível buscar as pessoas.{' '}
        <button type="button" className="underline" onClick={() => users.refetch()}>
          Tentar novamente
        </button>
      </div>
    )
  )

  return (
    <div className="flex flex-wrap items-center gap-[7px] text-sm font-medium tracking-[-0.015em] text-[#9b9c9f]">
      <TaskPicker
        {...picker('S')}
        name="Status"
        placeholder="Alterar status…"
        value={draft.status}
        options={statusOptions}
        onSelect={(status) => onChange({ status })}
      >
        <ProjectStatusIcon status={draft.status} />
        <span className="font-semibold text-[#dedee0]">{PROJECT_STATUS[draft.status].label}</span>
      </TaskPicker>

      <TaskPicker<string | null>
        {...picker('A')}
        wide
        name="Líder"
        placeholder="Definir líder…"
        value={draft.lead_id}
        options={[
          { value: null, label: 'Sem líder', icon: noLeadIcon },
          ...people.map((person) => personOption(person)),
        ]}
        onSelect={(lead_id) => onChange({ lead_id })}
        feedback={usersFeedback}
      >
        {lead ? (
          <>
            <Avatar person={lead} />
            <span className="max-w-40 truncate font-semibold text-[#dedee0]">
              {lead.first_name}
            </span>
          </>
        ) : (
          <>{noLeadIcon} Líder</>
        )}
      </TaskPicker>

      <TaskPicker<string>
        {...picker('M')}
        wide
        name="Membros"
        placeholder="Adicionar membros…"
        value={memberIds}
        options={people.map((person) => personOption(person, memberRole(person.id)))}
        onSelect={(id) => onChange({ member_ids: toggleMember(draft, userId, id) })}
        feedback={usersFeedback}
      >
        {members.length > 1 ? (
          <>
            <span className="flex -space-x-1.5">
              {members.slice(0, MAX_AVATARS).map((person) => (
                <Avatar key={person.id} person={person} />
              ))}
            </span>
            <span className="font-semibold text-[#dedee0]">{members.length} membros</span>
          </>
        ) : (
          <>
            <Users className="size-3.5 shrink-0" aria-hidden /> Membros
          </>
        )}
      </TaskPicker>

      <TaskDueDatePicker
        {...picker('D')}
        clearable={false}
        value={draft.due_date}
        onChange={(date) => date && onChange({ due_date: date })}
      />

      <TagPicker
        {...picker('L')}
        group="Suas tags"
        catalog={tags}
        create={createTag}
        value={draft.tag_ids}
        onChange={(tag_ids) => onChange({ tag_ids })}
      />
    </div>
  )
}

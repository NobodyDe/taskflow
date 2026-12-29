import { Calendar, CircleDot, Flag, Tag, User, Users } from 'lucide-react'
import type { ProjectMember, ProjectWithTaskCounts } from '@taskflow/contracts'
import ProjectStatusDropdown from '@/features/project-workspace/components/header/ProjectStatusDropdown'
import TaskTags from '@/features/tasks/components/TaskTags'
import { parseApiDate } from '@/lib/date/parseApiDate'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function formatDateValue(raw: string): string {
  const date = parseApiDate(raw)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

interface OverviewDetailsCardProps {
  project: ProjectWithTaskCounts
  members: ProjectMember[]
  membersLoading: boolean
}

export default function OverviewDetailsCard({
  project,
  members,
  membersLoading,
}: OverviewDetailsCardProps) {
  const lead = members.find((member) => member.id === project.lead_id)
  const visibleMembers = members.slice(0, 5)
  const extraMembers = Math.max(0, members.length - visibleMembers.length)

  return (
    <section
      aria-labelledby="overview-details-heading"
      className="rounded-xl border border-white/[0.08] bg-card p-6"
    >
      <h2
        id="overview-details-heading"
        className="text-[15px] font-semibold tracking-tight text-foreground"
      >
        Detalhes
      </h2>

      <dl className="mt-5 space-y-4 text-sm">
        <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3">
          <dt className="flex items-center gap-2.5 text-muted-foreground">
            <CircleDot className="size-4 shrink-0 text-zinc-500" aria-hidden />
            Status
          </dt>
          <dd className="min-w-0">
            <ProjectStatusDropdown projectId={project.id} status={project.status} />
          </dd>
        </div>

        <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3">
          <dt className="flex items-center gap-2.5 text-muted-foreground">
            <User className="size-4 shrink-0 text-zinc-500" aria-hidden />
            Líder
          </dt>
          <dd className="min-w-0">
            {membersLoading ? (
              <span className="text-xs text-muted-foreground">Carregando…</span>
            ) : lead ? (
              <span className="inline-flex max-w-full items-center gap-2">
                <span
                  aria-hidden
                  style={{ backgroundColor: lead.color_hex }}
                  className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white"
                >
                  {lead.initials}
                </span>
                <span className="truncate font-medium text-foreground">
                  {`${lead.first_name} ${lead.last_name}`.trim()}
                </span>
              </span>
            ) : (
              <span className="text-muted-foreground">Sem líder</span>
            )}
          </dd>
        </div>

        <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3">
          <dt className="flex items-center gap-2.5 text-muted-foreground">
            <Calendar className="size-4 shrink-0 text-zinc-500" aria-hidden />
            Início
          </dt>
          <dd className="font-medium text-foreground tabular-nums">
            {formatDateValue(project.created_at)}
          </dd>
        </div>

        <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3">
          <dt className="flex items-center gap-2.5 text-muted-foreground">
            <Flag className="size-4 shrink-0 text-zinc-500" aria-hidden />
            Prazo
          </dt>
          <dd className="font-medium text-foreground tabular-nums">
            {formatDateValue(project.due_at)}
          </dd>
        </div>

        <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3">
          <dt className="flex items-center gap-2.5 text-muted-foreground">
            <Users className="size-4 shrink-0 text-zinc-500" aria-hidden />
            Membros
          </dt>
          <dd className="flex min-w-0 items-center gap-2">
            {membersLoading ? (
              <span className="text-xs text-muted-foreground">Carregando…</span>
            ) : (
              <>
                <div className="flex items-center -space-x-1.5">
                  {visibleMembers.map((member) => (
                    <span
                      key={member.id}
                      style={{ backgroundColor: member.color_hex }}
                      title={`${member.first_name} ${member.last_name}`.trim()}
                      className="grid size-6 shrink-0 place-items-center rounded-full border border-card text-[10px] font-semibold text-white"
                    >
                      {member.initials}
                    </span>
                  ))}
                  {extraMembers > 0 && (
                    <span className="grid size-6 shrink-0 place-items-center rounded-full border border-card bg-secondary text-[10px] font-medium text-muted-foreground">
                      +{extraMembers}
                    </span>
                  )}
                </div>
                <span className="text-sm font-medium text-muted-foreground tabular-nums">
                  {members.length}
                </span>
              </>
            )}
          </dd>
        </div>

        <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-3">
          <dt className="flex h-6 items-center gap-2.5 text-muted-foreground">
            <Tag className="size-4 shrink-0 text-zinc-500" aria-hidden />
            Tags
          </dt>
          <dd className="flex min-h-6 min-w-0 items-center">
            {project.tags.length > 0 ? (
              <TaskTags tags={project.tags} />
            ) : (
              <span className="text-muted-foreground">Sem tags</span>
            )}
          </dd>
        </div>
      </dl>
    </section>
  )
}

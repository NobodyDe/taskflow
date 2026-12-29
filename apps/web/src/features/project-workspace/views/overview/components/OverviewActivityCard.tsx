import { Link } from 'react-router'
import type { ProjectActivityItem } from '@taskflow/contracts'
import { useProjectActivity } from '@/features/projects/api'
import { formatFullDate } from '@/lib/date/formatFullDate'
import { formatRelativeTime } from '@/lib/date/formatRelativeTime'
import { parseApiDate } from '@/lib/date/parseApiDate'
import { useAuthStore } from '@/stores/useAuthStore'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })

function formatActivityTimestamp(date: Date): string {
  if (Date.now() - date.getTime() < WEEK_MS) {
    return formatRelativeTime(date)
  }
  return shortDateFormatter.format(date)
}

function ActivityRow({
  projectId,
  item,
  currentUserId,
}: {
  projectId: string
  item: ProjectActivityItem
  currentUserId?: string
}) {
  const createdAt = parseApiDate(item.created_at)
  const actorLabel =
    item.actor.id === currentUserId
      ? 'Você'
      : `${item.actor.first_name} ${item.actor.last_name}`.trim()

  return (
    <li className="flex items-center gap-3 py-2 text-sm">
      <span
        aria-hidden
        style={{ backgroundColor: item.actor.color_hex }}
        className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white"
      >
        {item.actor.initials}
      </span>

      <p className="min-w-0 flex-1 truncate text-muted-foreground">
        <span className="font-medium text-foreground">{actorLabel}</span>{' '}
        {item.type === 'task_created' && item.task_id && item.task_title ? (
          <>
            criou{' '}
            <Link
              to={`/projects/${projectId}/tasks/${item.task_id}`}
              className="font-medium text-foreground transition-colors hover:underline"
            >
              {item.task_title}
            </Link>
          </>
        ) : item.type === 'task_comment' && item.task_id && item.task_title ? (
          <>
            comentou em{' '}
            <Link
              to={`/projects/${projectId}/tasks/${item.task_id}`}
              className="font-medium text-foreground transition-colors hover:underline"
            >
              {item.task_title}
            </Link>
          </>
        ) : (
          <span>comentou no projeto</span>
        )}
      </p>

      {!Number.isNaN(createdAt.getTime()) && (
        <time
          dateTime={createdAt.toISOString()}
          title={formatFullDate(createdAt)}
          className="shrink-0 text-xs text-muted-foreground tabular-nums"
        >
          {formatActivityTimestamp(createdAt)}
        </time>
      )}
    </li>
  )
}

export default function OverviewActivityCard({ projectId }: { projectId: string }) {
  const currentUserId = useAuthStore((state) => state.user?.id)
  const { data: items = [], isPending, isError, refetch } = useProjectActivity(projectId, 8)

  return (
    <section
      aria-labelledby="overview-activity-heading"
      className="rounded-xl border border-white/[0.08] bg-card p-6"
    >
      <header className="flex items-center justify-between gap-3">
        <h2
          id="overview-activity-heading"
          className="text-[15px] font-semibold tracking-tight text-foreground"
        >
          Atividade recente
        </h2>
        <Link
          to={`/projects/${projectId}/activity`}
          className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Ver tudo
        </Link>
      </header>

      {isPending ? (
        <p role="status" className="mt-4 text-xs text-muted-foreground">
          Carregando atividades…
        </p>
      ) : isError ? (
        <p role="alert" className="mt-4 text-xs text-red-400">
          Não foi possível carregar as atividades.{' '}
          <button type="button" onClick={() => refetch()} className="underline underline-offset-2">
            Tentar novamente
          </button>
        </p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhuma atividade recente.</p>
      ) : (
        <ul className="mt-3.5 divide-y divide-white/[0.04]">
          {items.map((item) => (
            <ActivityRow
              key={item.id}
              projectId={projectId}
              item={item}
              currentUserId={currentUserId}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

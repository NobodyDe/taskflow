import type { UserTag } from '@taskflow/contracts'
import TaskTags from '@/features/tasks/components/TaskTags'

const MAX_VISIBLE = 3

export default function ProjectCardTags({ tags }: { tags: UserTag[] }) {
  if (!tags.length) return null
  const hidden = tags.slice(MAX_VISIBLE)

  return (
    <div className="mb-5 flex flex-wrap items-center gap-1.5">
      <TaskTags tags={tags.slice(0, MAX_VISIBLE)} inline />
      {hidden.length > 0 && (
        <span
          title={hidden.map((tag) => tag.name).join(', ')}
          className="text-[11px] text-muted-foreground tabular-nums"
        >
          +{hidden.length}
        </span>
      )}
    </div>
  )
}

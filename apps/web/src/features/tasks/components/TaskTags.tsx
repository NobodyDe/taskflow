import type { UserTag } from '@taskflow/contracts'

export default function TaskTags({ tags, inline = false }: { tags: UserTag[]; inline?: boolean }) {
  if (!tags.length) return null
  return (
    <span className={inline ? 'contents' : 'flex flex-wrap gap-1.5'}>
      {tags.map((tag) => (
        <span
          key={tag.id}
          className="inline-flex h-6 min-w-0 max-w-full items-center gap-1.5 rounded-full border border-white/10 px-2.5 text-[11px] text-zinc-300"
        >
          <span
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: tag.color_hex }}
          />
          <span className="truncate">{tag.name}</span>
        </span>
      ))}
    </span>
  )
}

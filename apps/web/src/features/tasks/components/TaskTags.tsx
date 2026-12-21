import type { Tag } from '@taskflow/contracts'

export default function TaskTags({ tags }: { tags: Tag[] }) {
  if (!tags.length) return null
  return (
    <span className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag.id}
          className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-zinc-300"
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

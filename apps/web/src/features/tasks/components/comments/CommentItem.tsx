import type { CommentBase } from '@taskflow/contracts'
import { formatFullDate } from '@/lib/date/formatFullDate'
import { formatRelativeTime } from '@/lib/date/formatRelativeTime'
import { parseApiDate } from '@/lib/date/parseApiDate'
import CommentAvatar from './CommentAvatar'
import CommentBody from './CommentBody'

export default function CommentItem({ comment }: { comment: CommentBase }) {
  const { author, body_json, created_at, parent_comment_id } = comment
  const createdAt = parseApiDate(created_at)

  return (
    <article className="px-[18px] py-4">
      <header className="flex items-center gap-2.5 text-sm leading-5">
        <CommentAvatar initials={author.initials} color={author.color_hex} />
        <span className="min-w-0 truncate font-semibold text-white">
          {`${author.first_name} ${author.last_name}`.trim()}
        </span>
        <time
          dateTime={createdAt.toISOString()}
          title={formatFullDate(createdAt)}
          className="shrink-0 text-[#98999c]"
        >
          {formatRelativeTime(createdAt)}
        </time>
      </header>
      <div className={parent_comment_id ? 'mt-1.5 pl-[30px]' : 'mt-1.5'}>
        <CommentBody value={body_json} />
      </div>
    </article>
  )
}

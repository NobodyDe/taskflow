interface CommentAvatarProps {
  initials?: string
  color?: string
}

export default function CommentAvatar({ initials, color }: CommentAvatarProps) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: color }}
      className="grid size-5 shrink-0 place-items-center rounded-full bg-[#26262a] text-[9px] font-semibold text-white"
    >
      {initials}
    </span>
  )
}

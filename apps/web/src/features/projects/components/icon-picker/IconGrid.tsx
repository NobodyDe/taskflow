import { useRef, useState, type KeyboardEvent } from 'react'
import type { ProjectIconOption } from '../../constants/projectIcons'
import { moveInGrid } from '../../utils/moveInGrid'
import ProjectIcon from '../shared/ProjectIcon'

const COLUMNS = 12

interface IconGridProps {
  icons: readonly ProjectIconOption[]
  selected: string | null
  color: string
  onSelect: (name: string) => void
}

/** Uma única parada de Tab: dentro da grade, quem anda são as setas. */
export default function IconGrid({ icons, selected, color, onSelect }: IconGridProps) {
  const grid = useRef<HTMLDivElement>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const indexOf = (name: string | null) => icons.findIndex((icon) => icon.name === name)
  const tabStop = Math.max(0, indexOf(indexOf(focused) >= 0 ? focused : selected))

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const next = moveInGrid(event.key, tabStop, icons.length, COLUMNS)
    if (next === null) return
    event.preventDefault()
    grid.current?.querySelectorAll('button')[next]?.focus()
  }

  return (
    <div
      ref={grid}
      role="group"
      aria-label="Ícones"
      onKeyDown={handleKey}
      style={{ color, gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr))` }}
      className="grid"
    >
      {icons.map(({ name, label }, index) => (
        <button
          key={name}
          type="button"
          aria-label={label}
          aria-pressed={name === selected}
          title={label}
          tabIndex={index === tabStop ? 0 : -1}
          onFocus={() => setFocused(name)}
          onClick={() => onSelect(name)}
          className="grid aspect-square place-items-center rounded-md hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 aria-pressed:bg-white/15"
        >
          <ProjectIcon name={name} className="size-[18px]" />
        </button>
      ))}
    </div>
  )
}

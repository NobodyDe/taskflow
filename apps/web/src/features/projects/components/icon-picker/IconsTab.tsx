import { useState } from 'react'
import { searchProjectIcons } from '../../utils/searchProjectIcons'
import ColorSwatches from './ColorSwatches'
import IconGrid from './IconGrid'

interface IconsTabProps {
  color: string
  selected: string | null
  onColorChange: (color: string) => void
  onIconChange: (icon: string) => void
}

export default function IconsTab({ color, selected, onColorChange, onIconChange }: IconsTabProps) {
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState<string | null>(null)
  const shownColor = preview ?? color
  const icons = searchProjectIcons(query)

  function changeColor(next: string) {
    setPreview(null)
    onColorChange(next)
  }

  return (
    <>
      <ColorSwatches value={shownColor} onPreview={setPreview} onChange={changeColor} />
      <input
        type="search"
        aria-label="Buscar ícones"
        placeholder="Buscar ícones…"
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-11 w-full shrink-0 border-b border-white/5 px-3.5 text-sm text-white placeholder:text-[#9a9b9e] focus:outline-none"
      />
      <div className="h-72 min-h-0 shrink overflow-y-auto overscroll-contain p-2">
        <IconGrid icons={icons} selected={selected} color={shownColor} onSelect={onIconChange} />
        <p role="status" className="px-1.5 text-sm text-zinc-400">
          {icons.length === 0 && 'Nenhum ícone encontrado'}
        </p>
      </div>
    </>
  )
}

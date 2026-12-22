import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import type { SlashItem } from './slashItems'

export interface SlashMenuHandle {
  handleKey: (event: KeyboardEvent) => boolean
}

interface SlashMenuProps {
  items: SlashItem[]
  onSelect: (item: SlashItem) => void
  onClose: () => void
  ref?: Ref<SlashMenuHandle>
}

export default function SlashMenu({ items, onSelect, onClose, ref }: SlashMenuProps) {
  const [highlighted, setHighlighted] = useState(0)
  const activeItem = useRef<HTMLDivElement>(null)
  const active = Math.min(highlighted, items.length - 1)

  useEffect(() => setHighlighted(0), [items])

  useEffect(() => {
    activeItem.current?.scrollIntoView({ block: 'nearest' })
  }, [active])

  // Escuta antes do Dialog, que também fecha com Esc.
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', closeOnEscape, true)
    return () => window.removeEventListener('keydown', closeOnEscape, true)
  }, [onClose])

  useImperativeHandle(ref, () => ({
    handleKey({ key }) {
      if (key === 'ArrowDown') setHighlighted((active + 1) % items.length)
      else if (key === 'ArrowUp') setHighlighted((active - 1 + items.length) % items.length)
      else if (key === 'Enter') onSelect(items[active])
      else return false
      return true
    },
  }))

  return (
    <div
      onMouseDown={(event) => event.preventDefault()}
      onWheel={(event) => event.stopPropagation()}
      className="flex w-80 max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-xl border border-[#343436] bg-[#212123] text-sm font-medium text-[#ebebed] shadow-xl"
    >
      <div
        role="listbox"
        aria-label="Blocos"
        className="max-h-72 scheme-dark overflow-y-auto p-1.5 [scrollbar-width:thin]"
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            ref={index === active ? activeItem : undefined}
            role="option"
            aria-selected={index === active}
            onPointerMove={() => setHighlighted(index)}
            onClick={() => onSelect(item)}
            className={`flex h-8 cursor-pointer items-center gap-3 rounded-lg px-2 ${index === active ? 'bg-[#313234]' : ''}`}
          >
            <item.icon className="size-4 shrink-0 text-[#c9c9cc]" aria-hidden />
            <span className="flex-1 truncate">{item.label}</span>
            {item.hint && (
              <span aria-hidden className="text-xs text-[#8a8b8e]">
                {item.hint}
              </span>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        tabIndex={-1}
        onClick={onClose}
        className="flex h-10 shrink-0 items-center justify-between border-t border-white/5 px-3.5 hover:bg-[#2a2b2d]"
      >
        Fechar menu
        <span aria-hidden className="text-xs text-[#8a8b8e]">
          esc
        </span>
      </button>
    </div>
  )
}

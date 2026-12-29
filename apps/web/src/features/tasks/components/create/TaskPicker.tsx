import { Fragment, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { Popover } from 'radix-ui'
import { normalizeText } from '@/lib/normalizeText'

interface Option<T> {
  value: T
  label: string
  /** Texto secundário, exibido depois do nome. */
  detail?: string
  icon: ReactNode
  number?: number
  group?: string
}

interface TaskPickerProps<T> {
  name: string
  shortcut?: string
  wide?: boolean
  placeholder: string
  options: Option<T>[]
  value: T | T[]
  onSelect: (value: T) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  triggerClassName?: string
  triggerTitle?: string
  triggerAriaLabel?: string
  disabled?: boolean
  feedback?: ReactNode
  footer?: (query: string, close: () => void) => ReactNode
}

export default function TaskPicker<T extends string | null>({
  name,
  shortcut,
  wide,
  placeholder,
  options,
  value,
  onSelect,
  open,
  onOpenChange,
  children,
  triggerClassName = 'inline-flex h-[27px] max-w-full items-center gap-1 rounded-full bg-[#2a2b2d] px-2 hover:bg-[#353638] data-[state=open]:bg-[#353638]',
  triggerTitle,
  triggerAriaLabel,
  disabled = false,
  feedback,
  footer,
}: TaskPickerProps<T>) {
  const listId = useId()
  const list = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [highlighted, setHighlighted] = useState<number | null>(null)
  const search = normalizeText(query.trim())
  const results = !open
    ? []
    : search
      ? options.filter((item) => normalizeText(item.label).includes(search))
      : options
  const multiple = Array.isArray(value)
  const isSelected = (id: T) => (Array.isArray(value) ? value.includes(id) : id === value)
  const selected = results.findIndex((item) => isSelected(item.value))
  const active = highlighted ?? Math.max(0, selected)

  function changeOpen(next: boolean) {
    setQuery('')
    setHighlighted(null)
    onOpenChange(next)
  }

  function choose(item: Option<T>) {
    onSelect(item.value)
    if (!multiple) changeOpen(false)
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey) return
    const { key } = event
    if (key === 'Enter') {
      event.preventDefault()
      if (results[active]) choose(results[active])
    } else if ((key === 'ArrowDown' || key === 'ArrowUp') && results.length) {
      event.preventDefault()
      const index = (active + (key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
      setHighlighted(index)
      list.current?.querySelectorAll('[role="option"]')[index]?.scrollIntoView({ block: 'nearest' })
    } else if (!query && /^\d$/.test(key)) {
      const item = results.find((option) => option.number === Number(key))
      if (item) {
        event.preventDefault()
        choose(item)
      }
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={changeOpen} modal={multiple}>
      <Popover.Trigger
        type="button"
        disabled={disabled}
        title={triggerTitle}
        aria-label={
          triggerAriaLabel ??
          (multiple
            ? name
            : `${name} — ${options.find((item) => item.value === value)?.label ?? name}`)
        }
        aria-keyshortcuts={shortcut}
        className={triggerClassName}
      >
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label={name}
          align="start"
          sideOffset={5}
          collisionPadding={8}
          className={`z-[60] flex max-h-[var(--radix-popover-content-available-height)] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-xl border border-[#343436] bg-[#212123] text-[15px] font-medium tracking-[-0.015em] text-[#ebebed] shadow-xl ${wide ? 'w-80' : 'w-[266px]'}`}
        >
          <div className="flex h-10 shrink-0 items-center gap-1 border-b border-white/5 pr-3.5 pl-[15px] text-[#9a9b9e]">
            <input
              role="combobox"
              aria-label={placeholder}
              aria-controls={listId}
              aria-expanded
              aria-autocomplete="list"
              aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
              autoComplete="off"
              placeholder={placeholder}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setHighlighted(0)
              }}
              onKeyDown={handleKey}
              className="min-w-0 flex-1 font-normal text-white placeholder:text-[#9a9b9e] focus:outline-none"
            />
            {shortcut?.split('+').map((key) => (
              <kbd
                aria-hidden
                key={key}
                className="grid size-5 place-items-center rounded border border-white/5 font-sans text-xs"
              >
                {key === 'Shift' ? '⇧' : key}
              </kbd>
            ))}
          </div>
          <div
            ref={list}
            id={listId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            aria-label={name}
            className="overflow-y-auto overscroll-contain p-[7px]"
          >
            {results.map((item, index) => (
              <Fragment key={item.value ?? 'none'}>
                {item.group && item.group !== results[index - 1]?.group && (
                  <div role="presentation" className="px-2 py-2 text-[13px] text-[#9b9c9e]">
                    {item.group}
                  </div>
                )}
                <div
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isSelected(item.value)}
                  onMouseDown={(event) => event.preventDefault()}
                  onPointerMove={() => setHighlighted(index)}
                  onClick={() => choose(item)}
                  className={`flex h-[35px] cursor-pointer items-center gap-2.5 rounded-[9px] px-2 font-[550] ${active === index ? 'bg-[#313234]' : ''}`}
                >
                  {item.icon}
                  <span className="flex-1 truncate">
                    {item.label}
                    {item.detail && (
                      <span className="ml-2 text-[13px] font-normal text-[#9b9c9e]">
                        {item.detail}
                      </span>
                    )}
                  </span>
                  {isSelected(item.value) && (
                    <Check aria-hidden className="size-3.5" strokeWidth={2.8} />
                  )}
                  {item.number != null && item.number < 10 && (
                    <span
                      aria-hidden
                      className="w-4 text-center font-mono font-medium text-[#a1a2a4]"
                    >
                      {item.number}
                    </span>
                  )}
                </div>
              </Fragment>
            ))}
            {!results.length && !feedback && (
              <div className="px-2 py-2 text-zinc-400">Nenhum resultado</div>
            )}
          </div>
          {feedback}
          {open && footer?.(query.trim(), () => changeOpen(false))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

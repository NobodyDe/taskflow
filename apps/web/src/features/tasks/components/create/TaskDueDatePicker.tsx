import type { ReactNode } from 'react'
import { addDays, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CalendarDays, X } from 'lucide-react'
import { Popover } from 'radix-ui'
import { Calendar } from '@/components/ui/calendar'
import { parseTaskDueDate } from '@/features/tasks/utils/getTaskDueState'
import { formatShortDate } from '@/lib/date/formatShortDate'

interface TaskDueDatePickerProps {
  value: string | null
  onChange: (date: string | null) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  shortcut?: string
  /** Falso quando o prazo é obrigatório e só pode ser trocado. */
  clearable?: boolean
  disabled?: boolean
  triggerClassName?: string
  triggerAriaLabel?: string
  children?: ReactNode
}

function toIsoDate(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export default function TaskDueDatePicker({
  value,
  onChange,
  open,
  onOpenChange,
  shortcut,
  clearable = true,
  disabled = false,
  triggerClassName = 'inline-flex h-[27px] max-w-full items-center gap-1 rounded-full bg-[#2a2b2d] px-2 hover:bg-[#353638] data-[state=open]:bg-[#353638] disabled:opacity-50',
  triggerAriaLabel,
  children,
}: TaskDueDatePickerProps) {
  const selectedDate = value ? (parseTaskDueDate(value) ?? undefined) : undefined

  function selectDate(date: Date | undefined) {
    onChange(date ? toIsoDate(date) : null)
    onOpenChange(false)
  }

  const quickDates = [
    { label: 'Hoje', date: new Date() },
    { label: 'Amanhã', date: addDays(new Date(), 1) },
    { label: '+7 dias', date: addDays(new Date(), 7) },
  ]

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger
        type="button"
        disabled={disabled}
        aria-label={
          triggerAriaLabel ??
          (selectedDate ? `Prazo — ${formatShortDate(selectedDate)}` : 'Definir prazo')
        }
        aria-keyshortcuts={shortcut}
        className={triggerClassName}
      >
        {children ?? (
          <>
            <CalendarDays className="size-3.5 shrink-0" aria-hidden />
            {selectedDate ? (
              <span className="font-semibold text-[#dedee0]">{formatShortDate(selectedDate)}</span>
            ) : (
              'Prazo'
            )}
          </>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label="Definir prazo"
          align="start"
          sideOffset={5}
          collisionPadding={8}
          className="z-[60] max-h-[var(--radix-popover-content-available-height)] w-auto max-w-[calc(100vw-16px)] overflow-y-auto rounded-xl border border-[#343436] bg-[#000] p-2.5 text-sm text-[#ebebed] shadow-xl"
        >
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-white/5 px-1.5 pb-2">
            <span className="text-xs font-medium text-[#9a9b9e]">Escolher prazo</span>
            {shortcut && (
              <kbd
                aria-hidden
                className="grid size-5 place-items-center rounded border border-white/5 font-sans text-xs text-[#9a9b9e]"
              >
                {shortcut}
              </kbd>
            )}
          </div>

          <Calendar
            mode="single"
            locale={ptBR}
            selected={selectedDate}
            defaultMonth={selectedDate}
            onSelect={selectDate}
            className="bg-transparent p-1 [--cell-size:--spacing(8)]"
          />

          <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-2">
            {quickDates.map(({ label, date }) => (
              <button
                key={label}
                type="button"
                onClick={() => selectDate(date)}
                className="rounded-md bg-white/[0.05] px-2 py-1 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                {label}
              </button>
            ))}
            {clearable && value && (
              <button
                type="button"
                onClick={() => {
                  onChange(null)
                  onOpenChange(false)
                }}
                className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-red-300"
              >
                <X className="size-3" aria-hidden />
                Remover
              </button>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

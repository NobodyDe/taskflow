import { useState } from 'react'
import { CalendarDays, CircleSlash, Ellipsis, ListTree } from 'lucide-react'
import { Popover } from 'radix-ui'

interface TaskOptionsProps {
  onOpenDueDate: () => void
}

export default function TaskOptions({ onOpenDueDate }: TaskOptionsProps) {
  const [open, setOpen] = useState(false)

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        type="button"
        aria-label="Mais opções"
        className="grid size-[27px] place-items-center rounded-full bg-[#2a2b2d] hover:bg-[#353638] data-[state=open]:bg-[#353638]"
      >
        <Ellipsis className="size-4" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label="Mais opções"
          align="start"
          sideOffset={5}
          collisionPadding={8}
          className="z-[60] max-h-[var(--radix-popover-content-available-height)] w-[266px] max-w-[calc(100vw-16px)] overflow-y-auto rounded-xl border border-[#343436] bg-[#212123] p-[7px] text-sm font-medium text-zinc-100 shadow-xl"
        >
          <button
            type="button"
            className="flex h-[35px] w-full items-center gap-2 rounded-lg px-2 hover:bg-[#313234] focus-visible:bg-[#313234]"
            onClick={() => {
              setOpen(false)
              onOpenDueDate()
            }}
          >
            <CalendarDays className="size-4 text-zinc-400" aria-hidden /> Prazo
          </button>
          {[
            { Icon: CircleSlash, label: 'Bloqueada por' },
            { Icon: ListTree, label: 'Adicionar subtarefa' },
          ].map(({ Icon, label }) => (
            <button
              key={label}
              disabled
              type="button"
              className="flex h-[35px] w-full items-center gap-2 px-2 text-zinc-400"
            >
              <Icon className="size-4" aria-hidden /> {label}
              <span className="ml-auto text-xs text-zinc-500">Em breve</span>
            </button>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

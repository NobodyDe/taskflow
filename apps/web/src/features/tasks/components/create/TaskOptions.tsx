import { useState } from 'react'
import { CalendarDays, CircleSlash, Ellipsis, ListTree } from 'lucide-react'
import { Popover } from 'radix-ui'

interface TaskOptionsProps {
  dueDate: string | null
  onChange: (date: string | null) => void
}

export default function TaskOptions({ dueDate, onChange }: TaskOptionsProps) {
  const [panel, setPanel] = useState<'options' | 'date' | null>(null)

  function select(date: string | null) {
    onChange(date)
    setPanel(null)
  }

  return (
    <Popover.Root open={panel !== null} onOpenChange={(open) => setPanel(open ? 'options' : null)}>
      {dueDate && (
        <button
          type="button"
          onClick={() => setPanel('date')}
          aria-label="Editar prazo"
          className="inline-flex h-[27px] items-center gap-1 rounded-full bg-[#2a2b2d] px-2 text-[#dedee0] hover:bg-[#353638]"
        >
          <CalendarDays className="size-3.5" aria-hidden />
          <time dateTime={dueDate}>{dueDate.split('-').reverse().join('/')}</time>
        </button>
      )}
      <Popover.Trigger
        type="button"
        aria-label="Mais opções"
        className="grid size-[27px] place-items-center rounded-full bg-[#2a2b2d] hover:bg-[#353638] data-[state=open]:bg-[#353638]"
      >
        <Ellipsis className="size-4" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label={panel === 'date' ? 'Definir prazo' : 'Mais opções'}
          align="start"
          sideOffset={5}
          collisionPadding={8}
          className="z-[60] max-h-[var(--radix-popover-content-available-height)] w-[266px] max-w-[calc(100vw-16px)] overflow-y-auto rounded-xl border border-[#343436] bg-[#212123] p-[7px] text-sm font-medium text-zinc-100 shadow-xl"
        >
          {panel === 'options' ? (
            <>
              <button
                type="button"
                className="flex h-[35px] w-full items-center gap-2 rounded-lg px-2 hover:bg-[#313234] focus-visible:bg-[#313234]"
                onClick={() => setPanel('date')}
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
            </>
          ) : (
            <form
              className="space-y-3 p-2"
              onSubmit={(event) => {
                event.preventDefault()
                event.stopPropagation()
                select(String(new FormData(event.currentTarget).get('date')))
              }}
            >
              <label className="block">
                Prazo
                <input
                  type="date"
                  autoFocus
                  required
                  min="0001-01-01"
                  max="9999-12-31"
                  defaultValue={dueDate ?? ''}
                  name="date"
                  className="mt-2 block w-full rounded-lg border border-white/10 bg-[#2a2b2d] px-2 py-1.5 [color-scheme:dark]"
                />
              </label>
              <div className="flex justify-end gap-2 text-xs">
                {dueDate && (
                  <button
                    type="button"
                    className="mr-auto text-zinc-300"
                    onClick={() => select(null)}
                  >
                    Remover prazo
                  </button>
                )}
                <button className="rounded-full bg-[#5e6ad2] px-3 py-1.5 font-semibold hover:bg-[#6c78dc]">
                  Aplicar
                </button>
              </div>
            </form>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Popover, Tabs } from 'radix-ui'
import { DEFAULT_PROJECT_ICON } from '../../utils/projectIconPath'
import ProjectColorBadge from '../shared/ProjectColorBadge'
import IconsTab from './IconsTab'
import UploadTab from './UploadTab'

interface ProjectIconPickerProps {
  color: string
  icon: string | null
  /** Quando existe, aparece no lugar do ícone. */
  imageUrl: string | null
  isPending?: boolean
  onColorChange: (color: string) => void
  onIconChange: (icon: string) => void
  /** null remove a imagem atual. */
  onImageChange: (file: File | null) => void
}

const tabClass =
  '-mb-px border-b-2 border-transparent px-2 py-2.5 text-sm font-medium text-[#9a9b9e] transition-colors hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 data-[state=active]:border-[#5e6ad2] data-[state=active]:text-white'

export default function ProjectIconPicker({
  color,
  icon,
  imageUrl,
  isPending = false,
  onColorChange,
  onIconChange,
  onImageChange,
}: ProjectIconPickerProps) {
  const [open, setOpen] = useState(false)
  const hasImage = Boolean(imageUrl)

  return (
    // Sem `disabled` durante o envio: o botão perderia o foco devolvido ao fechar.
    <Popover.Root open={open} onOpenChange={(next) => setOpen(next && !isPending)}>
      <Popover.Trigger
        type="button"
        aria-label="Alterar ícone do projeto"
        aria-busy={isPending}
        title="Alterar ícone do projeto"
        className="relative shrink-0 rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ProjectColorBadge color={color} icon={icon} imageUrl={imageUrl} />
        {isPending && (
          <span className="absolute inset-0 grid place-items-center rounded-lg bg-black/60">
            <LoaderCircle className="size-4 animate-spin text-white" aria-hidden />
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label="Ícone do projeto"
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="z-[60] flex max-h-[var(--radix-popover-content-available-height)] w-[390px] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-xl border border-[#343436] bg-[#212123] text-[#ebebed] shadow-xl"
        >
          <Tabs.Root defaultValue={hasImage ? 'upload' : 'icons'} className="flex min-h-0 flex-col">
            <Tabs.List
              aria-label="Tipo de ícone"
              className="flex shrink-0 gap-2 border-b border-white/5 px-2"
            >
              <Tabs.Trigger value="icons" className={tabClass}>
                Ícones
              </Tabs.Trigger>
              <Tabs.Trigger value="upload" className={tabClass}>
                Upload
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="icons" tabIndex={-1} className="flex min-h-0 flex-col">
              <IconsTab
                color={color}
                selected={hasImage ? null : (icon ?? DEFAULT_PROJECT_ICON)}
                onColorChange={onColorChange}
                onIconChange={(next) => {
                  onIconChange(next)
                  setOpen(false)
                }}
              />
            </Tabs.Content>
            <Tabs.Content value="upload" tabIndex={-1}>
              <UploadTab
                hasImage={hasImage}
                onChange={(file) => {
                  onImageChange(file)
                  setOpen(false)
                }}
              />
            </Tabs.Content>
          </Tabs.Root>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

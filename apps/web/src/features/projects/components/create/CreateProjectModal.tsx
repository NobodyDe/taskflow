import { lazy, Suspense, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import type { Project } from '@taskflow/contracts'
import { ApiError } from '@/lib/api-client'
import { useCreateProject } from '../../api'
import ProjectColorField from './ProjectColorField'
import { createProjectInput, newProjectDraft, type ProjectDraft } from './projectDraft'
import ProjectProperties from './ProjectProperties'

// O editor é pesado e só é necessário com o modal aberto.
const TaskBodyEditor = lazy(() => import('@/features/tasks/components/body/TaskBodyEditor'))

const SHORTCUTS = ['S', 'A', 'M', 'D', 'L']

interface CreateProjectModalProps {
  onClose: () => void
  onCreated: (project: Project) => void
}

function creationError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 413)
      return 'O texto ficou grande demais. Reduza a descrição para criar o projeto.'
    if (error.status === 400) {
      const message = (error.data as { message?: unknown } | null)?.message
      return typeof message === 'string' ? message : 'Confira os campos e tente novamente.'
    }
  }
  return 'Não foi possível criar o projeto. Tente novamente.'
}

function isTyping(target: HTMLElement) {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target.isContentEditable
  )
}

export default function CreateProjectModal({ onClose, onCreated }: CreateProjectModalProps) {
  const [draft, setDraft] = useState(() => newProjectDraft())
  const [menu, setMenu] = useState<string | null>(null)
  const name = useRef<HTMLInputElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const submitting = useRef(false)
  const create = useCreateProject()
  const canCreate = !!draft.name.trim() && !create.isPending

  function change(changes: Partial<ProjectDraft>) {
    if (create.isError) create.reset()
    setDraft((current) => ({ ...current, ...changes }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !canCreate) return
    submitting.current = true
    create.mutate(createProjectInput(draft), {
      onSettled() {
        submitting.current = false
      },
      onSuccess: onCreated,
    })
  }

  function handleKey(event: KeyboardEvent<HTMLFormElement>) {
    const target = event.target as HTMLElement
    // Os menus abrem fora do formulário, mas o React propaga as teclas deles até aqui.
    const isOutside = !event.currentTarget.contains(target)
    if (menu || isOutside || event.nativeEvent.isComposing || create.isPending) return
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.requestSubmit()
      return
    }
    if (isTyping(target) || event.ctrlKey || event.metaKey || event.altKey) return
    const shortcut = event.key.toUpperCase()
    if (SHORTCUTS.includes(shortcut)) {
      event.preventDefault()
      setMenu(shortcut)
    }
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !submitting.current) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            if (document.activeElement instanceof HTMLElement)
              opener.current = document.activeElement
            name.current?.focus()
          }}
          onInteractOutside={(event) => {
            if ((event.target as HTMLElement).closest('[data-slash-menu]')) event.preventDefault()
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            opener.current?.focus()
          }}
          className="fixed top-1/2 left-1/2 z-50 flex h-[min(780px,calc(100dvh-24px))] w-[calc(100%-24px)] max-w-[960px] -translate-1/2 flex-col overflow-hidden rounded-[22px] border border-[#2d2d30] bg-[#1a1a1b] text-[#dedee0] shadow-[0_12px_48px_#0006] [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-indigo-400"
        >
          <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit} onKeyDown={handleKey}>
            <header className="flex shrink-0 items-center justify-between py-3 pr-3 pl-5">
              <Dialog.Title className="text-sm font-semibold">Novo projeto</Dialog.Title>
              <Dialog.Close
                type="button"
                aria-label="Fechar"
                className="grid size-7 place-items-center rounded-lg text-[#9c9da0] hover:bg-white/5 hover:text-white"
              >
                <X size={19} aria-hidden />
              </Dialog.Close>
            </header>

            <fieldset
              disabled={create.isPending}
              className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto px-5 pt-1 pb-5"
            >
              <ProjectColorField
                value={draft.color_hex}
                onChange={(color_hex) => change({ color_hex })}
              />
              <input
                ref={name}
                aria-label="Nome do projeto"
                placeholder="Nome do projeto"
                required
                autoComplete="off"
                maxLength={120}
                value={draft.name}
                onChange={(event) => change({ name: event.target.value })}
                className="mt-4 w-full shrink-0 text-2xl font-semibold tracking-[-0.025em] placeholder:text-[#606164] focus:outline-none"
              />
              <textarea
                aria-label="Resumo do projeto"
                placeholder="Adicione um resumo curto…"
                rows={1}
                maxLength={2000}
                value={draft.description}
                onChange={(event) => change({ description: event.target.value })}
                className="mt-2 mb-3 field-sizing-content w-full shrink-0 resize-none text-[15px] leading-relaxed placeholder:text-[#606164] focus:outline-none"
              />
              <ProjectProperties draft={draft} onChange={change} menu={menu} setMenu={setMenu} />
              <div className="mt-6 flex flex-1 flex-col border-t border-white/[0.08] pt-6">
                <Suspense>
                  <TaskBodyEditor
                    value={draft.body_json}
                    editable={!create.isPending}
                    label="Descrição do projeto"
                    placeholder="Escreva uma descrição, um briefing ou reúna ideias…"
                    onChange={(body_json) => change({ body_json })}
                    className="min-h-40"
                  />
                </Suspense>
              </div>
            </fieldset>

            <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-white/[0.08] px-4 py-3">
              {create.isError && (
                <p role="alert" className="min-w-0 flex-1 text-sm text-red-300">
                  {creationError(create.error)}
                </p>
              )}
              <button
                type="submit"
                disabled={!canCreate}
                aria-keyshortcuts="Control+Enter Meta+Enter"
                className="h-[31px] rounded-full bg-[#5e6ad2] px-3 text-sm font-semibold tracking-[-0.02em] text-white shadow-sm enabled:hover:bg-[#707ce0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {create.isPending ? 'Criando…' : 'Criar projeto'}
              </button>
            </footer>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

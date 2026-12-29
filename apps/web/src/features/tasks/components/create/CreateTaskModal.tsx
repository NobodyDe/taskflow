import { lazy, Suspense, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Maximize2, Minimize2, Paperclip, X } from 'lucide-react'
import { Dialog, Switch } from 'radix-ui'
import type { Project, TaskStatus } from '@taskflow/contracts'
import { ApiError } from '@/lib/api-client'
import { useCreateTask } from '../../api'
import TaskProperties from './TaskProperties'
import { createTaskInput, newTaskDraft, nextTaskDraft, type NewTaskDraft } from './taskDraft'

// O editor é pesado e só é necessário com o modal aberto.
const TaskBodyEditor = lazy(() => import('../body/TaskBodyEditor'))

interface CreateTaskModalProps {
  project: Project
  projects: Project[]
  initialStatus: TaskStatus
  initialDueDate?: string | null
  onClose: () => void
  onCreated: (target: Project) => void
}

function creationError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 403 || error.status === 404)
      return 'Sem acesso ao projeto. Escolha outro projeto.'
    if (error.status === 413)
      return 'A descrição ficou grande demais. Reduza o texto para criar a tarefa.'
    if (error.status === 400) {
      const message = (error.data as { message?: unknown } | null)?.message
      return typeof message === 'string' ? message : 'Confira o título, o prazo e o responsável.'
    }
  }
  return 'Não foi possível criar a tarefa. Tente novamente.'
}

export default function CreateTaskModal({
  project,
  projects,
  initialStatus,
  initialDueDate = null,
  onClose,
  onCreated,
}: CreateTaskModalProps) {
  const [draft, setDraft] = useState(() => newTaskDraft(project.id, initialStatus, initialDueDate))
  const [expanded, setExpanded] = useState(false)
  const [createMore, setCreateMore] = useState(false)
  const [editorKey, setEditorKey] = useState(0)
  const [menu, setMenu] = useState<string | null>(null)
  const title = useRef<HTMLInputElement>(null)
  const submitting = useRef(false)
  const opener = useRef<HTMLElement | null>(null)
  const create = useCreateTask(draft.projectId)
  const target = projects.find((item) => item.id === draft.projectId)
  const canCreate = !!target && !!draft.title.trim() && !create.isPending
  const SizeIcon = expanded ? Minimize2 : Maximize2

  function change(changes: Partial<NewTaskDraft>) {
    if (create.isError || create.isSuccess) create.reset()
    setDraft((current) => ({ ...current, ...changes }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !canCreate || !target) return
    submitting.current = true
    create.mutate(createTaskInput(draft), {
      onSettled() {
        submitting.current = false
      },
      onSuccess() {
        if (!createMore) return onCreated(target)
        setDraft(nextTaskDraft(draft))
        setEditorKey((key) => key + 1)
        requestAnimationFrame(() => title.current?.focus())
      },
    })
  }

  function handleKey(event: KeyboardEvent<HTMLFormElement>) {
    if (
      menu ||
      event.nativeEvent.isComposing ||
      create.isPending ||
      !event.currentTarget.contains(event.target as Node)
    )
      return
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.requestSubmit()
      return
    }
    if (
      event.target instanceof HTMLInputElement ||
      (event.target as HTMLElement).isContentEditable ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return
    const shortcut = (event.shiftKey ? 'Shift+' : '') + event.key.toUpperCase()
    if (['S', 'P', 'A', 'Shift+P', 'L', 'D'].includes(shortcut)) {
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
            title.current?.focus()
          }}
          onInteractOutside={(event) => {
            if ((event.target as HTMLElement).closest('[data-slash-menu]')) event.preventDefault()
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            opener.current?.focus()
          }}
          className={`fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] -translate-1/2 flex-col overflow-auto rounded-[22px] border border-[#2d2d30] bg-[#1a1a1b] text-[#dedee0] shadow-[0_12px_48px_#0006] [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-indigo-400 ${expanded ? 'h-[90dvh] max-w-[1100px]' : 'max-w-[825px]'}`}
        >
          <Dialog.Title className="sr-only">Nova tarefa</Dialog.Title>
          <form className="flex flex-1 flex-col" onSubmit={submit} onKeyDown={handleKey}>
            <fieldset
              disabled={create.isPending}
              className="flex min-w-0 flex-1 flex-col px-[13px] pt-[18px] pb-[13px]"
            >
              <div className="flex items-center gap-3 px-1.5">
                <input
                  ref={title}
                  aria-label="Título da tarefa"
                  placeholder="Título da tarefa"
                  required
                  autoComplete="off"
                  maxLength={80}
                  value={draft.title}
                  onChange={(event) => change({ title: event.target.value })}
                  className="h-7 min-w-0 flex-1 text-[19px] font-semibold tracking-[-0.025em] placeholder:text-[#606164] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={expanded ? 'Restaurar tamanho' : 'Expandir modal'}
                  aria-pressed={expanded}
                  onClick={() => setExpanded(!expanded)}
                  className="grid size-7 place-items-center rounded-lg text-[#9c9da0] hover:bg-white/5 hover:text-white"
                >
                  <SizeIcon size={15} strokeWidth={2.6} aria-hidden />
                </button>
                <Dialog.Close
                  type="button"
                  aria-label="Fechar"
                  className="grid size-7 place-items-center rounded-lg text-[#9c9da0] hover:bg-white/5 hover:text-white"
                >
                  <X size={19} aria-hidden />
                </Dialog.Close>
              </div>
              <div className="mx-1.5 mt-4 min-h-[88px] flex-1">
                <Suspense>
                  <TaskBodyEditor
                    key={editorKey}
                    value={draft.description_json}
                    editable={!create.isPending}
                    onChange={(description_json) => change({ description_json })}
                    className={expanded ? 'min-h-[50dvh]' : 'min-h-[88px]'}
                  />
                </Suspense>
              </div>
              <TaskProperties
                draft={draft}
                projects={projects}
                onChange={change}
                menu={menu}
                setMenu={setMenu}
              />
              {(!target || create.isError) && (
                <p role="alert" className="mt-3 px-2 text-sm text-red-300">
                  {target
                    ? creationError(create.error)
                    : 'Projeto indisponível. Selecione outro projeto.'}
                </p>
              )}
              <footer className="mt-[26px] flex flex-wrap items-center gap-3 text-sm">
                <button
                  type="button"
                  title="Anexar arquivos em breve"
                  aria-label="Anexar arquivos em breve"
                  disabled
                  className="grid size-[31px] place-items-center rounded-full bg-[#2a2b2d] text-[#a1a2a4]"
                >
                  <Paperclip size={14} aria-hidden />
                </button>
                <span
                  role="status"
                  className="min-w-0 max-w-full truncate text-xs text-emerald-400 max-sm:order-last max-sm:w-full max-sm:empty:hidden sm:flex-1"
                >
                  {create.isSuccess && `Tarefa criada em ${target?.name}`}
                </span>
                <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-[#a1a2a4]">
                  <Switch.Root
                    checked={createMore}
                    onCheckedChange={setCreateMore}
                    className="flex h-[15px] w-6 items-center rounded-full bg-[#737477] p-0.5 data-[state=checked]:bg-[#5e6ad2]"
                  >
                    <Switch.Thumb className="size-[11px] rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[9px]" />
                  </Switch.Root>
                  Criar mais
                </label>
                <button
                  type="submit"
                  disabled={!canCreate}
                  aria-keyshortcuts="Control+Enter Meta+Enter"
                  className="h-[31px] rounded-full bg-[#5e6ad2] px-3 font-semibold tracking-[-0.02em] text-white shadow-sm enabled:hover:bg-[#707ce0] disabled:cursor-not-allowed"
                >
                  {create.isPending ? 'Criando…' : 'Criar tarefa'}
                </button>
              </footer>
            </fieldset>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

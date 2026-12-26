import { useRef, useState, type KeyboardEvent } from 'react'
import { Loader2, Plus } from 'lucide-react'
import type { CreateTaskInput } from '@taskflow/contracts'
import { useCreateTask } from '@/features/tasks/api'

interface InlineTaskCreatorProps {
  projectId: string
  defaultCreateInput: Partial<CreateTaskInput>
  groupLabel: string
}

export default function InlineTaskCreator({
  projectId,
  defaultCreateInput,
  groupLabel,
}: InlineTaskCreatorProps) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const create = useCreateTask(projectId)

  function cancel() {
    setTitle('')
    setEditing(false)
    create.reset()
  }

  function submit() {
    const trimmed = title.trim()
    if (!trimmed || create.isPending) return
    create.mutate(
      { ...defaultCreateInput, title: trimmed },
      {
        onSuccess() {
          setTitle('')
          window.requestAnimationFrame(() => inputRef.current?.focus())
        },
      }
    )
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      submit()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      cancel()
    }
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={`Adicionar tarefa em ${groupLabel}`}
        className="flex h-9 w-full items-center gap-2 border-b border-border/60 px-6 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-white/[0.025] hover:text-foreground"
      >
        <Plus className="size-3.5 shrink-0" aria-hidden />
        <span>Adicionar tarefa</span>
      </button>
    )
  }

  return (
    <div className="border-b border-border/60 bg-white/[0.02] px-6 py-1.5">
      <div className="flex h-7 items-center gap-2">
        {create.isPending ? (
          <Loader2 className="size-3.5 shrink-0 animate-spin text-muted-foreground" aria-hidden />
        ) : (
          <Plus className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
        )}
        <input
          ref={inputRef}
          type="text"
          autoFocus
          value={title}
          disabled={create.isPending}
          aria-label={`Título da nova tarefa em ${groupLabel}`}
          placeholder="Título da tarefa… (Enter para criar, Esc para cancelar)"
          onChange={(event) => {
            setTitle(event.target.value)
            if (create.isError) create.reset()
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (!title.trim() && !create.isPending) cancel()
          }}
          className="min-w-0 flex-1 bg-transparent text-xs text-foreground placeholder:text-zinc-500 focus:outline-none disabled:opacity-60"
        />
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={submit}
          disabled={!title.trim() || create.isPending}
          className="rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-white disabled:opacity-40"
        >
          Adicionar
        </button>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={cancel}
          disabled={create.isPending}
          className="rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground disabled:opacity-40"
        >
          Cancelar
        </button>
      </div>
      {create.isError && (
        <p role="alert" className="mt-1 pl-5 text-xs text-red-400">
          Não foi possível criar a tarefa. Tente novamente.
        </p>
      )}
    </div>
  )
}

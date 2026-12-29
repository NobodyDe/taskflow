import { useState, type KeyboardEvent } from 'react'
import { Check, Pencil, X } from 'lucide-react'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import { useUpdateProject } from '@/features/projects/api'

const MAX_DESCRIPTION_LENGTH = 2000

interface OverviewAboutCardProps {
  project: ProjectWithTaskCounts
}

export default function OverviewAboutCard({ project }: OverviewAboutCardProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(project.description)
  const updateProject = useUpdateProject()

  function startEditing() {
    updateProject.reset()
    setDraft(project.description)
    setEditing(true)
  }

  function cancelEditing() {
    updateProject.reset()
    setDraft(project.description)
    setEditing(false)
  }

  function saveDescription() {
    if (updateProject.isPending) return
    const trimmed = draft.trim()
    if (trimmed === project.description.trim()) {
      setEditing(false)
      return
    }
    updateProject.mutate(
      { projectId: project.id, description: trimmed },
      {
        onSuccess: () => setEditing(false),
      }
    )
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelEditing()
    } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      saveDescription()
    }
  }

  const description = project.description.trim()

  return (
    <section
      aria-labelledby="overview-about-heading"
      className="rounded-xl border border-white/[0.08] bg-card p-6"
    >
      <header className="flex items-center justify-between gap-3">
        <h2
          id="overview-about-heading"
          className="text-[15px] font-semibold tracking-tight text-foreground"
        >
          Sobre
        </h2>
        {!editing && (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Pencil className="size-3.5" aria-hidden />
            Editar
          </button>
        )}
      </header>

      {editing ? (
        <div className="mt-4 space-y-3">
          <textarea
            aria-label="Descrição do projeto"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={MAX_DESCRIPTION_LENGTH}
            rows={4}
            autoFocus
            disabled={updateProject.isPending}
            placeholder="Descreva objetivos, contexto e escopo deste projeto…"
            className="w-full resize-y rounded-lg border border-white/10 bg-[#141416] px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none disabled:opacity-60"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground tabular-nums">
              {draft.length}/{MAX_DESCRIPTION_LENGTH} · Ctrl+Enter para salvar
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelEditing}
                disabled={updateProject.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground disabled:opacity-50"
              >
                <X className="size-3.5" aria-hidden />
                Cancelar
              </button>
              <button
                type="button"
                onClick={saveDescription}
                disabled={updateProject.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Check className="size-3.5" aria-hidden />
                {updateProject.isPending ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          </div>
          {updateProject.isError && (
            <p role="alert" className="text-xs text-red-400">
              Não foi possível salvar a descrição. Tente novamente.
            </p>
          )}
        </div>
      ) : description ? (
        <p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere text-zinc-300">
          {description}
        </p>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">Sem descrição ainda.</p>
      )}
    </section>
  )
}

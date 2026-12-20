import { useState, type FormEvent } from 'react'
import type { Project } from '@taskflow/contracts'
import { useUpdateProject } from '@/features/projects/api'

interface ProjectEditFormProps {
  project: Pick<Project, 'id' | 'name' | 'description'>
  onClose: () => void
  compact?: boolean
}

export default function ProjectEditForm({
  project,
  onClose,
  compact = false,
}: ProjectEditFormProps) {
  const [name, setName] = useState(project.name)
  const [description, setDescription] = useState(project.description)
  const [error, setError] = useState<string | null>(null)
  const updateProject = useUpdateProject()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanedName = name.trim()
    const cleanedDescription = compact ? project.description : description.trim()

    if (!cleanedName) {
      setError('Dê um nome ao projeto.')
      return
    }

    if (cleanedName === project.name && cleanedDescription === project.description) {
      onClose()
      return
    }

    updateProject.mutate(
      { projectId: project.id, name: cleanedName, description: cleanedDescription },
      {
        onSuccess: onClose,
        onError: () => setError('Não foi possível salvar. Tente novamente.'),
      }
    )
  }

  const fieldClass =
    'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-subtle focus:border-ring focus:outline-none'

  if (compact) {
    return (
      <form
        onSubmit={handleSubmit}
        onKeyDown={(event) => event.key === 'Escape' && onClose()}
        className="relative z-10 flex flex-wrap items-center gap-2"
      >
        <input
          aria-label="Nome do projeto"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={120}
          autoFocus
          className="h-8 min-w-44 flex-1 rounded-md border border-input bg-background px-2.5 text-sm font-semibold text-foreground focus:border-ring focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={updateProject.isPending}
          className="rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground transition-colors hover:bg-white disabled:opacity-60"
        >
          {updateProject.isPending ? 'Salvando…' : 'Salvar'}
        </button>
        {error && (
          <p role="alert" className="w-full text-xs text-danger">
            {error}
          </p>
        )}
      </form>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className="flex flex-col gap-2"
    >
      <input
        aria-label="Nome do projeto"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={120}
        autoFocus
        className={`${fieldClass} font-semibold`}
      />
      <textarea
        aria-label="Descrição do projeto"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={120}
        rows={3}
        className={`${fieldClass} resize-none leading-relaxed`}
      />
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={updateProject.isPending}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-white disabled:opacity-60"
        >
          {updateProject.isPending ? 'Salvando…' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}

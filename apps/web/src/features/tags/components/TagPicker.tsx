import { useState } from 'react'
import { Plus, Tag as TagIcon } from 'lucide-react'
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query'
import type { CreateTagInput, UserTag } from '@taskflow/contracts'
import TaskPicker from '@/features/tasks/components/create/TaskPicker'
import TaskTags from '@/features/tasks/components/TaskTags'
import { ApiError } from '@/lib/api-client'

export interface TagPickerProps {
  catalog: UseQueryResult<UserTag[]>
  create: UseMutationResult<UserTag, Error, CreateTagInput>
  /** Título da lista: diz de quem são as tags. */
  group: string
  initialTags?: UserTag[]
  value: string[]
  onChange: (ids: string[]) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  shortcut?: string
  variant?: 'pill' | 'sidebar' | 'list'
  disabled?: boolean
}

export default function TagPicker({
  catalog,
  create,
  group,
  initialTags = [],
  value,
  onChange,
  open,
  onOpenChange,
  shortcut,
  variant = 'pill',
  disabled = false,
}: TagPickerProps) {
  const [color, setColor] = useState('#a98deb')
  const tags = catalog.data ?? initialTags
  const selected = tags.filter((tag) => value.includes(tag.id))

  function toggle(id: string) {
    if (create.isPending) return
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id])
  }

  function closeOrOpen(next: boolean) {
    if (create.isPending) return
    create.reset()
    onOpenChange(next)
  }

  function add(name: string, close: () => void) {
    create.mutate(
      { name, color_hex: color },
      {
        onSuccess(tag) {
          onChange([...value, tag.id])
          close()
        },
      }
    )
  }

  function catalogFeedback() {
    if (catalog.isPending)
      return (
        <p role="status" className="p-3 text-sm text-zinc-400">
          Carregando tags…
        </p>
      )
    if (catalog.isError)
      return (
        <div role="alert" className="p-3 text-sm text-zinc-400">
          Erro ao carregar tags.{' '}
          <button type="button" className="underline" onClick={() => catalog.refetch()}>
            Tentar novamente
          </button>
        </div>
      )
    return null
  }

  function renderFooter(name: string, close: () => void) {
    const exists = tags.some((tag) => tag.name.toLowerCase() === name.toLowerCase())
    const failed = create.isError && create.variables.name === name
    if (exists && !failed) return null
    if (!name)
      return (
        <p className="border-t border-white/5 px-4 py-3 text-xs text-zinc-400">
          Digite um nome para criar uma tag.
        </p>
      )
    return (
      <div className="shrink-0 border-t border-white/5 p-2 text-sm">
        {!exists && (
          <div className="flex items-center gap-2">
            <label
              title="Cor da tag"
              className="relative ml-2 size-5 shrink-0 rounded-full ring-1 ring-white/20 focus-within:ring-2"
              style={{ backgroundColor: color }}
            >
              <input
                type="color"
                aria-label="Cor da tag"
                value={color}
                disabled={create.isPending}
                onChange={(event) => setColor(event.target.value)}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
            </label>
            <button
              type="button"
              disabled={create.isPending || name.length > 80}
              onClick={() => add(name, close)}
              className="flex h-8 min-w-0 flex-1 items-center gap-1 rounded-lg px-2 hover:bg-[#313234] disabled:opacity-60"
            >
              <Plus className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{create.isPending ? 'Criando…' : `Criar “${name}”`}</span>
            </button>
          </div>
        )}
        {name.length > 80 && (
          <p role="alert" className="p-2 text-xs text-red-300">
            Use até 80 caracteres.
          </p>
        )}
        {failed && (
          <p role="alert" className="p-2 text-xs text-red-300">
            {create.error instanceof ApiError && create.error.status === 409
              ? 'Essa tag já existe. Selecione-a na lista.'
              : 'Erro ao criar a tag. Tente novamente.'}
          </p>
        )}
      </div>
    )
  }

  const isInlineVariant = variant === 'sidebar' || variant === 'list'

  const picker = (
    <TaskPicker<string>
      open={open}
      onOpenChange={closeOrOpen}
      name="Tags"
      shortcut={shortcut}
      placeholder="Adicionar tags…"
      value={value}
      onSelect={toggle}
      disabled={disabled}
      triggerClassName={
        isInlineVariant
          ? selected.length
            ? 'inline-flex size-6 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100 data-[state=open]:bg-white/10 data-[state=open]:text-zinc-100 disabled:opacity-50'
            : 'inline-flex h-7 items-center gap-1.5 rounded-md px-1.5 text-xs text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-200 data-[state=open]:bg-white/[0.06] data-[state=open]:text-zinc-200 disabled:opacity-50'
          : undefined
      }
      options={tags.map((tag) => ({
        value: tag.id,
        label: tag.name,
        group,
        icon: (
          <span
            aria-hidden
            className="ml-6 size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: tag.color_hex }}
          />
        ),
      }))}
      feedback={catalogFeedback()}
      footer={catalog.isSuccess ? renderFooter : undefined}
    >
      {variant === 'sidebar' ? (
        selected.length ? (
          <Plus aria-hidden className="size-3.5" />
        ) : (
          <>
            <Plus aria-hidden className="size-3.5" /> Adicionar tag
          </>
        )
      ) : variant === 'list' ? (
        selected.length ? (
          <Plus aria-hidden className="size-3.5" />
        ) : (
          <>
            <TagIcon aria-hidden className="size-3.5 -rotate-45" /> Adicionar
          </>
        )
      ) : (
        <>
          <TagIcon aria-hidden className="size-3.5 -rotate-45" /> Tags
        </>
      )}
    </TaskPicker>
  )

  return isInlineVariant ? (
    <>
      <TaskTags tags={selected} inline />
      {picker}
    </>
  ) : (
    <>
      {picker}
      <TaskTags tags={selected} inline />
    </>
  )
}

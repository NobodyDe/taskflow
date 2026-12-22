export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error'

interface AutosaveOptions<T> {
  delay: number
  save: (value: T) => Promise<unknown>
  onStatus: (status: AutosaveStatus, error?: unknown) => void
}

export function createAutosave<T>({ delay, save, onStatus }: AutosaveOptions<T>) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let pending: { value: T } | null = null
  let saving = false

  async function flush() {
    clearTimeout(timer)
    if (saving || !pending) return
    const current = pending
    pending = null
    saving = true
    onStatus('saving')
    try {
      await save(current.value)
      saving = false
      if (pending) flush()
      else onStatus('saved')
    } catch (error) {
      saving = false
      pending ??= current
      onStatus('error', error)
    }
  }

  function schedule(value: T) {
    pending = { value }
    clearTimeout(timer)
    timer = setTimeout(flush, delay)
  }

  return { schedule, flush, hasUnsaved: () => saving || pending !== null }
}

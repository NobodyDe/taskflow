import { useEffect, useMemo, useState } from 'react'
import { useBlocker } from 'react-router'
import type { RichTextDoc, TaskDetails } from '@taskflow/contracts'
import { useIsSavingTaskBody, useSaveTaskBody } from '@/features/tasks/api'
import { createAutosave, type AutosaveStatus } from '@/features/tasks/utils/createAutosave'
import { ApiError } from '@/lib/api-client'
import { isSupportedBody, textToBody } from '../body/taskBody'
import TaskBodyEditor from '../body/TaskBodyEditor'

const SAVE_DELAY = 800

const STATUS_LABEL: Record<AutosaveStatus, string> = {
  idle: '',
  saving: 'Salvando…',
  saved: 'Salvo',
  error: '',
}

function saveErrorMessage(error: unknown) {
  return error instanceof ApiError && error.status === 413
    ? 'A descrição ficou grande demais. Reduza o texto para salvar.'
    : 'Não foi possível salvar a descrição.'
}

export default function TaskDescription({ task }: { task: TaskDetails }) {
  const { description, description_json } = task
  const save = useSaveTaskBody(task)
  const [status, setStatus] = useState<AutosaveStatus>('idle')
  const [autosave] = useState(() =>
    createAutosave<RichTextDoc | null>({
      delay: SAVE_DELAY,
      save: save.mutateAsync,
      onStatus: setStatus,
    })
  )
  // Ao reabrir a tarefa, espera a gravação que ficou da visita anterior antes de liberar a edição.
  const isSaving = useIsSavingTaskBody(task.id)
  const isWaitingPreviousSave = isSaving && !autosave.hasUnsaved()
  const body = useMemo(
    () => description_json ?? textToBody(description),
    [description_json, description]
  )

  useEffect(() => {
    function warnUnsaved(event: BeforeUnloadEvent) {
      if (autosave.hasUnsaved()) event.preventDefault()
    }
    window.addEventListener('beforeunload', warnUnsaved)
    return () => {
      window.removeEventListener('beforeunload', warnUnsaved)
      autosave.flush()
    }
  }, [autosave])

  useBlocker(
    () => status === 'error' && !window.confirm('A descrição não foi salva. Sair mesmo assim?')
  )

  if (body && !isSupportedBody(body)) {
    return (
      <div className="mt-4 space-y-2">
        <p role="alert" className="text-xs text-amber-300">
          Esta descrição usa um formato que esta versão não reconhece. Recarregue a página.
        </p>
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-zinc-300">
          {description}
        </p>
      </div>
    )
  }

  return (
    <div className="mt-4">
      <TaskBodyEditor
        value={body}
        editable={!isWaitingPreviousSave}
        onChange={autosave.schedule}
        onBlur={autosave.flush}
        hasUnsaved={autosave.hasUnsaved}
        className="min-h-24"
      />
      {status === 'error' ? (
        <p role="alert" className="mt-2 text-xs text-red-300">
          {saveErrorMessage(save.error)}{' '}
          <button type="button" onClick={autosave.flush} className="underline underline-offset-2">
            Tentar novamente
          </button>
        </p>
      ) : (
        <p role="status" className="mt-2 h-4 text-xs text-zinc-500">
          {STATUS_LABEL[isWaitingPreviousSave ? 'saving' : status]}
        </p>
      )}
    </div>
  )
}

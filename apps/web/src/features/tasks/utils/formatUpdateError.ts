import { ApiError } from '@/lib/api-client'

export function formatUpdateError(error: unknown) {
  if (error instanceof ApiError) {
    const body = error.data as { message?: string; blockers?: { title: string }[] } | null
    if (body?.blockers?.length) {
      return `Conclua primeiro as tarefas bloqueadoras — ${body.blockers.map((b) => b.title).join(', ')}.`
    }
    if (typeof body?.message === 'string') return body.message
  }
  return 'Não foi possível salvar as alterações. Tente novamente.'
}

import type { CreateProjectInput } from '@taskflow/contracts'
import { addDays, format } from 'date-fns'
import { DEFAULT_PROJECT_COLOR } from '../../constants/projectColors.ts'

const DEFAULT_DUE_DAYS = 30

export interface ProjectDraft extends Omit<Required<CreateProjectInput>, 'due_at'> {
  /** Data de calendário (AAAA-MM-DD), sem horário. */
  due_date: string
  /** Enviada depois que o projeto existe: a rota da imagem exige o id dele. */
  image: File | null
}

export function newProjectDraft(now: Date = new Date()): ProjectDraft {
  return {
    name: '',
    description: '',
    color_hex: DEFAULT_PROJECT_COLOR,
    icon: null,
    image: null,
    status: 'backlog',
    lead_id: null,
    member_ids: [],
    due_date: format(addDays(now, DEFAULT_DUE_DAYS), 'yyyy-MM-dd'),
    tag_ids: [],
    body_json: null,
  }
}

/** Quem cria e o líder são sempre membros, como a API grava. */
function fixedMemberIds(draft: ProjectDraft, userId: string): string[] {
  return draft.lead_id ? [userId, draft.lead_id] : [userId]
}

export function selectedMemberIds(draft: ProjectDraft, userId: string): string[] {
  return [...new Set([...fixedMemberIds(draft, userId), ...draft.member_ids])]
}

export function toggleMember(draft: ProjectDraft, userId: string, id: string): string[] {
  if (fixedMemberIds(draft, userId).includes(id)) return draft.member_ids
  return draft.member_ids.includes(id)
    ? draft.member_ids.filter((item) => item !== id)
    : [...draft.member_ids, id]
}

export function createProjectInput({
  due_date,
  image: _image,
  ...draft
}: ProjectDraft): CreateProjectInput {
  return {
    ...draft,
    name: draft.name.trim(),
    description: draft.description.trim(),
    // Meio-dia local: a data não muda de dia para quem está em um fuso próximo.
    due_at: new Date(`${due_date}T12:00:00`).toISOString(),
  }
}

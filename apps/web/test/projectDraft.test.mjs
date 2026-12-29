import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createProjectInput,
  newProjectDraft,
  selectedMemberIds,
  toggleMember,
} from '../src/features/projects/components/create/projectDraft.ts'

const body = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Briefing' }] }],
}

test('o rascunho começa em backlog, laranja, sem líder e com 30 dias de prazo', () => {
  assert.deepEqual(newProjectDraft(new Date(2026, 11, 29, 23, 30)), {
    name: '',
    description: '',
    color_hex: '#f2803a',
    status: 'backlog',
    lead_id: null,
    member_ids: [],
    due_date: '2027-01-28',
    tag_ids: [],
    body_json: null,
  })
})

test('o POST remove espaços das pontas e envia o prazo ao meio-dia local', () => {
  const draft = {
    ...newProjectDraft(),
    name: '  Site novo  ',
    description: '  Resumo  ',
    status: 'planned',
    lead_id: 'lider',
    member_ids: ['ana'],
    due_date: '2028-02-29',
    tag_ids: ['ui'],
    body_json: body,
  }
  assert.deepEqual(createProjectInput(draft), {
    name: 'Site novo',
    description: 'Resumo',
    color_hex: '#f2803a',
    status: 'planned',
    lead_id: 'lider',
    member_ids: ['ana'],
    due_at: new Date(2028, 1, 29, 12).toISOString(),
    tag_ids: ['ui'],
    body_json: body,
  })
})

test('quem cria e o líder aparecem como membros, sem repetir', () => {
  const draft = { ...newProjectDraft(), lead_id: 'lider', member_ids: ['ana', 'lider'] }
  assert.deepEqual(selectedMemberIds(draft, 'eu'), ['eu', 'lider', 'ana'])
  assert.deepEqual(selectedMemberIds({ ...draft, lead_id: 'eu', member_ids: [] }, 'eu'), ['eu'])
})

test('marcar e desmarcar altera só quem foi convidado', () => {
  const draft = { ...newProjectDraft(), lead_id: 'lider', member_ids: ['ana'] }
  assert.deepEqual(toggleMember(draft, 'eu', 'bia'), ['ana', 'bia'])
  assert.deepEqual(toggleMember(draft, 'eu', 'ana'), [])
  assert.deepEqual(toggleMember(draft, 'eu', 'eu'), ['ana'])
  assert.deepEqual(toggleMember(draft, 'eu', 'lider'), ['ana'])
})

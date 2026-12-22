import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createTaskInput,
  newTaskDraft,
  nextTaskDraft,
} from '../src/features/tasks/components/create/taskDraft.ts'

const body = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Conferir' }] }],
}

test('o formulário começa no status escolhido, sem prioridade, prazo ou responsável', () => {
  const draft = newTaskDraft('projeto', 'review')
  assert.deepEqual(draft, {
    projectId: 'projeto',
    title: '',
    description_json: null,
    status: 'review',
    priority: null,
    assigned_to: null,
    due_date: null,
    tag_ids: [],
  })
})

test('o POST envia só os campos editáveis e preserva a data de calendário', () => {
  const draft = {
    ...newTaskDraft('projeto', 'done'),
    title: '  Publicar versão  ',
    description_json: body,
    tag_ids: ['ui', 'api'],
    due_date: '2028-02-29',
  }
  assert.deepEqual(createTaskInput(draft), {
    title: 'Publicar versão',
    description_json: body,
    status: 'done',
    priority: null,
    assigned_to: null,
    due_date: '2028-02-29',
    tag_ids: ['ui', 'api'],
  })
})

test('Criar mais preserva projeto, status, responsável, prioridade e tags', () => {
  const draft = {
    ...newTaskDraft('destino', 'in_progress'),
    title: 'Preparar versão',
    description_json: body,
    due_date: '2027-03-01',
    priority: 'critical',
    assigned_to: 'membro',
    tag_ids: ['ui'],
  }
  assert.deepEqual(nextTaskDraft(draft), {
    ...newTaskDraft('destino', 'in_progress'),
    priority: 'critical',
    assigned_to: 'membro',
    tag_ids: ['ui'],
  })
})

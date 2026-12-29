import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getProjectDueState } from '../src/features/projects/utils/getProjectDueState.ts'

const now = new Date(2026, 11, 29, 12)
const overdue = new Date(2026, 11, 1, 12).toISOString()

test('projeto aberto com prazo vencido aparece como atrasado', () => {
  for (const status of ['backlog', 'planned', 'in_progress'])
    assert.equal(getProjectDueState({ status, due_at: overdue }, now), 'overdue')
})

test('projeto concluído ou cancelado nunca aparece como atrasado', () => {
  for (const status of ['completed', 'canceled'])
    assert.equal(getProjectDueState({ status, due_at: overdue }, now), 'on_track')
})

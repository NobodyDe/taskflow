import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getTaskDueState, parseTaskDueDate } from '../src/features/tasks/utils/getTaskDueState.ts'

const now = new Date(2026, 11, 21, 18, 30)

test('marca prazo vencido quando a data é anterior a hoje', () => {
  const due = parseTaskDueDate('2026-12-20')
  assert.equal(getTaskDueState(due, 'todo', now), 'overdue')
})

test('marca prazo próximo quando faltam até 2 dias (hoje, 1 dia ou 2 dias)', () => {
  assert.equal(getTaskDueState(parseTaskDueDate('2026-12-21'), 'in_progress', now), 'due_soon')
  assert.equal(getTaskDueState(parseTaskDueDate('2026-12-22'), 'todo', now), 'due_soon')
  assert.equal(getTaskDueState(parseTaskDueDate('2026-12-23'), 'review', now), 'due_soon')
})

test('mantém prazo normal quando faltam mais de 2 dias', () => {
  assert.equal(getTaskDueState(parseTaskDueDate('2026-12-24'), 'todo', now), 'on_track')
})

test('ignora urgência quando a tarefa já está concluída (done) ou sem prazo', () => {
  assert.equal(getTaskDueState(parseTaskDueDate('2026-12-10'), 'done', now), 'on_track')
  assert.equal(getTaskDueState(parseTaskDueDate('2026-12-22'), 'done', now), 'on_track')
  assert.equal(getTaskDueState(null, 'todo', now), 'on_track')
})

test('rejeita formatos inválidos em parseTaskDueDate', () => {
  assert.equal(parseTaskDueDate('2026-02-31'), null)
  assert.equal(parseTaskDueDate('invalid'), null)
})

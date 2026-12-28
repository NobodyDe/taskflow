import assert from 'node:assert/strict'
import { test } from 'node:test'
import { changedFields } from '../src/features/tasks/dnd/changedFields.ts'

const task = { id: 't', status: 'todo', priority: 'high', due_date: null }

test('soltar no mesmo lugar não gera mudança', () => {
  assert.equal(changedFields(task, { status: 'todo' }), null)
  assert.equal(changedFields(task, { due_date: null }), null)
  assert.equal(changedFields(task, {}), null)
})

test('devolve só os campos que mudam, inclusive ao limpar um valor', () => {
  assert.deepEqual(changedFields(task, { status: 'review' }), { status: 'review' })
  assert.deepEqual(changedFields(task, { status: 'todo', priority: null }), { priority: null })
})

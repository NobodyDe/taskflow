import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const STATUSES = ['backlog', 'planned', 'in_progress', 'completed', 'canceled']
const PRIORITIES = ['critical', 'high', 'medium', 'low']
const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'review', 'done']

test('ESM (Vite/web) expõe as constantes na ordem do enum do Postgres', async () => {
  const esm = await import('@taskflow/contracts')
  assert.deepEqual([...esm.PROJECT_STATUSES], STATUSES)
  assert.deepEqual([...esm.PRIORITIES], PRIORITIES)
  assert.deepEqual([...esm.TASK_STATUSES], TASK_STATUSES)
})

test('CJS (Nest/api) expõe as mesmas constantes', () => {
  const cjs = require('@taskflow/contracts')
  assert.deepEqual([...cjs.PROJECT_STATUSES], STATUSES)
  assert.deepEqual([...cjs.PRIORITIES], PRIORITIES)
  assert.deepEqual([...cjs.TASK_STATUSES], TASK_STATUSES)
})

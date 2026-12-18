import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const STATUSES = ['planning', 'in_progress', 'at_risk', 'on_hold', 'completed']
const PRIORITIES = ['critical', 'high', 'medium', 'low']

test('ESM (Vite/web) expõe as constantes na ordem do enum do Postgres', async () => {
  const esm = await import('@taskflow/contracts')
  assert.deepEqual([...esm.PROJECT_STATUSES], STATUSES)
  assert.deepEqual([...esm.PRIORITIES], PRIORITIES)
})

test('CJS (Nest/api) expõe as mesmas constantes', () => {
  const cjs = require('@taskflow/contracts')
  assert.deepEqual([...cjs.PROJECT_STATUSES], STATUSES)
  assert.deepEqual([...cjs.PRIORITIES], PRIORITIES)
})

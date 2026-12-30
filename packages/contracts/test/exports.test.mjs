import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const STATUSES = ['backlog', 'planned', 'in_progress', 'completed', 'canceled']
const PRIORITIES = ['critical', 'high', 'medium', 'low']
const IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/tiff',
  'image/svg+xml',
]
const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'review', 'done']

test('ESM (Vite/web) expõe as constantes na ordem do enum do Postgres', async () => {
  const esm = await import('@taskflow/contracts')
  assert.deepEqual([...esm.PROJECT_STATUSES], STATUSES)
  assert.deepEqual([...esm.PRIORITIES], PRIORITIES)
  assert.deepEqual([...esm.TASK_STATUSES], TASK_STATUSES)
  assert.deepEqual([...esm.IMAGE_MIME_TYPES], IMAGE_MIME_TYPES)
  assert.equal(esm.MAX_IMAGE_BYTES, 5242880)
})

test('CJS (Nest/api) expõe as mesmas constantes', () => {
  const cjs = require('@taskflow/contracts')
  assert.deepEqual([...cjs.PROJECT_STATUSES], STATUSES)
  assert.deepEqual([...cjs.PRIORITIES], PRIORITIES)
  assert.deepEqual([...cjs.TASK_STATUSES], TASK_STATUSES)
  assert.deepEqual([...cjs.IMAGE_MIME_TYPES], IMAGE_MIME_TYPES)
  assert.equal(cjs.MAX_IMAGE_BYTES, 5242880)
})

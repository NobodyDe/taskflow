import assert from 'node:assert/strict'
import { test } from 'node:test'
import { filterSlashItems } from '../src/features/tasks/components/body/slashItems.ts'

const ids = (query, inTable = false) => filterSlashItems(query, inTable).map(({ id }) => id)

test('mostra os blocos na ordem do menu e as ações de tabela só dentro dela', () => {
  const blocks = 'text h1 h2 h3 h4 bullet ordered task toggle table quote code divider'.split(' ')
  const actions = 'row-below column-right delete-row delete-column delete-table'.split(' ')
  assert.deepEqual(ids(''), blocks)
  assert.deepEqual(ids('', true), [...actions, ...blocks.filter((id) => id !== 'table')])
})

test('busca por nome ou apelido em inglês, sem diferenciar acentos', () => {
  assert.deepEqual(ids('titulo'), ['h1', 'h2', 'h3', 'h4'])
  assert.deepEqual(ids('heading 2'), ['h2'])
  assert.deepEqual(ids('todo'), ['task'])
  assert.deepEqual(ids('CITAÇÃO'), ['quote'])
  assert.deepEqual(ids('zzz'), [])
})

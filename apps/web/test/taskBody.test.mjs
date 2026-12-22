import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getSchema } from '@tiptap/core'
import { RICH_TEXT_MARKS, RICH_TEXT_NODES } from '@taskflow/contracts'
import { taskBodyExtensions } from '../src/features/tasks/components/body/taskBodyExtensions.ts'
import { cleanBody, textToBody } from '../src/features/tasks/utils/taskBody.ts'

const p = (text) =>
  text ? { type: 'paragraph', content: [{ type: 'text', text }] } : { type: 'paragraph' }
const doc = (...content) => ({ type: 'doc', content })

test('o editor só produz blocos e marcas que a API aceita', () => {
  const { nodes, marks } = getSchema(taskBodyExtensions)
  assert.deepEqual(Object.keys(nodes).sort(), [...RICH_TEXT_NODES].sort())
  assert.deepEqual(Object.keys(marks).sort(), [...RICH_TEXT_MARKS].sort())
})

test('descrição antiga em texto vira um parágrafo por linha', () => {
  assert.deepEqual(textToBody('a\n\nb'), doc(p('a'), p(), p('b')))
  assert.equal(textToBody('  '), null)
  assert.equal(textToBody(null), null)
})

test('ignora parágrafos vazios no fim, que o editor cria sozinho ao clicar', () => {
  const quote = { type: 'blockquote', content: [p('x')] }
  assert.deepEqual(cleanBody(doc(quote, p())), doc(quote))
  assert.deepEqual(cleanBody(doc(p('a'), p(), p('b'))), doc(p('a'), p(), p('b')))
  assert.equal(cleanBody(doc(p(), p())), null)
})

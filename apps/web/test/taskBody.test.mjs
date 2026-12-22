import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getSchema } from '@tiptap/core'
import { RICH_TEXT_MARKS, RICH_TEXT_NODES } from '@taskflow/contracts'
import { taskBodyExtensions } from '../src/features/tasks/components/body/taskBodyExtensions.ts'
import {
  cleanBody,
  isSupportedBody,
  serializeBody,
  textToBody,
} from '../src/features/tasks/components/body/taskBody.ts'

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

test('compara o documento salvo com o do editor sem depender da ordem das chaves', () => {
  const saved = {
    content: [{ content: [{ text: 'x', type: 'text' }], type: 'paragraph' }],
    type: 'doc',
  }
  assert.equal(serializeBody(saved), serializeBody(doc(p('x'), p())))
  assert.equal(serializeBody(null), serializeBody(doc(p())))
})

test('reconhece documento que esta versão do editor não sabe abrir', () => {
  assert.equal(isSupportedBody(doc(p('x'))), true)
  assert.equal(isSupportedBody(doc({ type: 'video' })), false)
  assert.equal(isSupportedBody(doc({ type: 'table', content: [p('x')] })), false)
})

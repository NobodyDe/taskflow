import assert from 'node:assert/strict'
import { test } from 'node:test'
import { imageFileError } from '../src/lib/imageFile.ts'

const FIVE_MB = 5 * 1024 * 1024

test('aceita imagem de até 5 MB', () => {
  assert.equal(imageFileError({ type: 'image/png', size: FIVE_MB }), null)
  assert.equal(imageFileError({ type: 'image/svg+xml', size: 1 }), null)
})

test('recusa imagem acima de 5 MB', () => {
  assert.match(imageFileError({ type: 'image/png', size: FIVE_MB + 1 }), /5 MB/)
})

test('recusa formato que o servidor não converte', () => {
  for (const type of ['application/pdf', 'image/heic', '']) {
    assert.match(imageFileError({ type, size: 10 }), /Formato/)
  }
})

test('recusa arquivo vazio', () => {
  assert.match(imageFileError({ type: 'image/png', size: 0 }), /vazio/)
})

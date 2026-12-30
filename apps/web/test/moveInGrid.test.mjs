import assert from 'node:assert/strict'
import { test } from 'node:test'
import { moveInGrid } from '../src/features/projects/utils/moveInGrid.ts'

// 30 itens em 12 colunas: linhas de 12, 12 e 6.
const move = (key, index) => moveInGrid(key, index, 30, 12)

test('as setas andam um item na linha e uma linha na coluna', () => {
  assert.equal(move('ArrowRight', 0), 1)
  assert.equal(move('ArrowLeft', 12), 11)
  assert.equal(move('ArrowDown', 3), 15)
  assert.equal(move('ArrowUp', 15), 3)
})

test('nas pontas, fica onde está', () => {
  assert.equal(move('ArrowLeft', 0), 0)
  assert.equal(move('ArrowRight', 29), 29)
  assert.equal(move('ArrowUp', 5), 5)
  assert.equal(move('ArrowDown', 20), 20)
})

test('Home e End vão ao primeiro e ao último', () => {
  assert.equal(move('Home', 17), 0)
  assert.equal(move('End', 17), 29)
})

test('outras teclas não movem', () => {
  assert.equal(move('a', 3), null)
  assert.equal(move('Enter', 3), null)
})

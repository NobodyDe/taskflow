import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createAutosave } from '../src/features/tasks/utils/createAutosave.ts'

const tick = () => new Promise((resolve) => setImmediate(resolve))

function setup() {
  const saves = []
  const statuses = []
  const autosave = createAutosave({
    delay: 800,
    save: (value) => new Promise((resolve, reject) => saves.push({ value, resolve, reject })),
    onStatus: (status) => statuses.push(status),
  })
  return { autosave, saves, statuses, values: () => saves.map(({ value }) => value) }
}

test('grava uma vez, com o último valor, depois da pausa', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { autosave, values } = setup()
  autosave.schedule('a')
  t.mock.timers.tick(700)
  autosave.schedule('b')
  t.mock.timers.tick(700)
  assert.deepEqual(values(), [])
  t.mock.timers.tick(100)
  assert.deepEqual(values(), ['b'])
})

test('flush grava na hora e não faz nada sem pendência', async () => {
  const { autosave, saves, values } = setup()
  autosave.flush()
  assert.deepEqual(values(), [])
  autosave.schedule('a')
  autosave.flush()
  assert.deepEqual(values(), ['a'])
  assert.equal(autosave.hasUnsaved(), true)
  saves[0].resolve()
  await tick()
  assert.equal(autosave.hasUnsaved(), false)
})

test('uma gravação por vez: a versão mais nova é a última', async () => {
  const { autosave, saves, values, statuses } = setup()
  for (const value of ['a', 'b', 'c']) {
    autosave.schedule(value)
    autosave.flush()
  }
  assert.deepEqual(values(), ['a'])
  saves[0].resolve()
  await tick()
  assert.deepEqual(values(), ['a', 'c'])
  saves[1].resolve()
  await tick()
  assert.deepEqual(statuses, ['saving', 'saving', 'saved'])
})

test('após falha guarda o texto e flush tenta de novo', async () => {
  const { autosave, saves, values, statuses } = setup()
  autosave.schedule('a')
  autosave.flush()
  saves[0].reject(new Error('rede'))
  await tick()
  assert.deepEqual(statuses, ['saving', 'error'])
  assert.equal(autosave.hasUnsaved(), true)
  autosave.flush()
  assert.deepEqual(values(), ['a', 'a'])
})

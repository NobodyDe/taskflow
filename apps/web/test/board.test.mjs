import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DEFAULT_TASKS_FILTER_STATE,
  groupBoardTasks,
} from '../src/features/project-workspace/views/utils/applyTaskFilters.ts'

function task(id, status, position, fields = {}) {
  return { id, title: id, status, position, priority: null, due_date: null, tags: [], ...fields }
}

function board(tasks, filters = {}) {
  const groups = groupBoardTasks(tasks, { ...DEFAULT_TASKS_FILTER_STATE, ...filters })
  return groups.map(({ status, tasks }) => [status, tasks.map(({ id }) => id)])
}

test('mantém a ordem dos status e esconde colunas vazias', () => {
  const tasks = [
    task('d', 'done', 0),
    task('r', 'review', 0),
    task('t', 'todo', 0),
    task('i', 'in_progress', 0),
  ]
  assert.deepEqual(
    board(tasks).map(([status]) => status),
    ['todo', 'in_progress', 'review', 'done']
  )
  assert.deepEqual(board(tasks.slice(0, 2)), [
    ['review', ['r']],
    ['done', ['d']],
  ])
  assert.deepEqual(board([]), [])
})

test('a ordem manual segue position, desempata por ID e sobrevive às ordenações temporárias', () => {
  const tasks = Object.freeze([
    task('b', 'todo', 8, {
      priority: 'high',
      due_date: '2027-04-30',
      created_at: '2026-12-03 00:00:00.123456+00',
    }),
    task('z', 'todo', 2, { created_at: '2026-12-02T00:00:00Z' }),
    task('a', 'todo', 8, {
      priority: 'critical',
      due_date: '2027-05-01',
      created_at: '2026-12-01T00:00:00Z',
    }),
  ])
  const order = (sort) => board(tasks, { sort })[0][1]
  assert.deepEqual(order('manual'), ['z', 'a', 'b'])
  assert.deepEqual(order('title'), ['a', 'b', 'z'])
  assert.deepEqual(order('priority'), ['a', 'b', 'z'])
  assert.deepEqual(order('due_date'), ['b', 'a', 'z'])
  assert.deepEqual(order('created_at'), ['b', 'z', 'a'])
  assert.deepEqual(order('manual'), ['z', 'a', 'b'])
  assert.deepEqual(
    tasks.map(({ position }) => position),
    [8, 2, 8]
  )
})

test('busca em tags e descrição e filtra inclusive tarefas sem prioridade', () => {
  const tasks = [
    task('a', 'todo', 0, { tags: [{ name: 'Backend' }], priority: 'high' }),
    task('b', 'done', 1, { description: 'Validar backend' }),
  ]
  assert.deepEqual(board(tasks, { search: ' BACKEND ', priorities: ['high'] }), [['todo', ['a']]])
  assert.deepEqual(board(tasks, { search: 'validar', priorities: [null] }), [['done', ['b']]])
  assert.deepEqual(board(tasks, { search: 'inexistente' }), [])
})

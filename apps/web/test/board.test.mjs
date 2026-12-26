import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DEFAULT_TASKS_FILTER_STATE,
  groupBoardTasks,
} from '../src/features/project-workspace/views/utils/applyTaskFilters.ts'

function task(id, status, position, fields = {}) {
  return {
    id,
    title: id,
    status,
    position,
    priority: null,
    due_date: null,
    created_at: '2026-12-01T00:00:00Z',
    tags: [],
    ...fields,
  }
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
    task('b', 'backlog', 0),
  ]
  assert.deepEqual(
    board(tasks).map(([status]) => status),
    ['backlog', 'todo', 'in_progress', 'review', 'done']
  )
  assert.deepEqual(board(tasks.slice(0, 2)), [
    ['review', ['r']],
    ['done', ['d']],
  ])
  assert.deepEqual(board([]), [])
})

test('a ordem padrão segue a prioridade e deixa tarefas sem prioridade no fim', () => {
  const tasks = [
    task('none', 'todo', 0, { due_date: '2026-12-01' }),
    task('low', 'todo', 1, { priority: 'low' }),
    task('medium', 'todo', 2, { priority: 'medium' }),
    task('high', 'todo', 3, { priority: 'high' }),
    task('critical', 'todo', 4, { priority: 'critical' }),
  ]
  assert.deepEqual(board(tasks), [['todo', ['critical', 'high', 'medium', 'low', 'none']]])
})

test('na mesma prioridade, ordena pelo prazo mais próximo e depois pela criação mais recente', () => {
  const high = (id, due_date, created_at) =>
    task(id, 'done', 0, { priority: 'high', due_date, created_at })
  const tasks = [
    high('sem-prazo-antiga', null, '2026-12-01T00:00:00Z'),
    high('sem-prazo-recente', null, '2026-12-03 00:00:00.123456+00'),
    high('futura', '2027-05-01', '2026-12-04T00:00:00Z'),
    high('mesmo-prazo-antiga', '2027-04-30', '2026-12-01T00:00:00Z'),
    high('mesmo-prazo-recente', '2027-04-30', '2026-12-02T00:00:00Z'),
    high('vencida', '2020-01-01', '2026-12-01T00:00:00Z'),
  ]
  assert.deepEqual(board(tasks)[0][1], [
    'vencida',
    'mesmo-prazo-recente',
    'mesmo-prazo-antiga',
    'futura',
    'sem-prazo-recente',
    'sem-prazo-antiga',
  ])
})

test('as demais ordenações desempatam por position e ID e não alteram a lista original', () => {
  const tasks = Object.freeze([
    task('b', 'todo', 8, { due_date: '2027-04-30', created_at: '2026-12-03T00:00:00Z' }),
    task('z', 'todo', 2, { created_at: '2026-12-02T00:00:00Z' }),
    task('a', 'todo', 8, { priority: 'critical', due_date: '2027-05-01' }),
  ])
  const order = (sort) => board(tasks, { sort })[0][1]
  assert.deepEqual(order('title'), ['a', 'b', 'z'])
  assert.deepEqual(order('due_date'), ['b', 'a', 'z'])
  assert.deepEqual(order('created_at'), ['b', 'z', 'a'])

  const tied = [task('b', 'todo', 8), task('a', 'todo', 8), task('z', 'todo', 2)]
  assert.deepEqual(board(tied, { sort: 'due_date' }), [['todo', ['z', 'a', 'b']]])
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

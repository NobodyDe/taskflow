import assert from 'node:assert/strict'
import { test } from 'node:test'
import { groupListTasks } from '../src/features/project-workspace/views/list/utils/groupListTasks.ts'
import { DEFAULT_TASKS_FILTER_STATE } from '../src/features/project-workspace/views/utils/applyTaskFilters.ts'

function task(id, fields = {}) {
  return {
    id,
    project_id: 'p1',
    parent_task_id: null,
    title: `Tarefa ${id}`,
    description: null,
    status: 'backlog',
    priority: null,
    created_by: 'u1',
    assigned_to: null,
    assignee: null,
    due_date: null,
    completed_at: null,
    position: 0,
    comments: 0,
    attachments_count: 0,
    tags: [],
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
    ...fields,
  }
}

function member(id, first_name, last_name) {
  return {
    id,
    first_name,
    last_name,
    initials: `${first_name[0]}${last_name[0]}`.toUpperCase(),
    color_hex: '#6366f1',
  }
}

test('agrupamento por status mantém os 5 grupos na ordem padrão mesmo vazios', () => {
  const tasks = [
    task('1', { status: 'backlog' }),
    task('2', { status: 'todo' }),
  ]

  const { groups, visibleTasks } = groupListTasks(tasks, DEFAULT_TASKS_FILTER_STATE)

  assert.equal(visibleTasks.length, 2)
  assert.deepEqual(
    groups.map((group) => [group.key, group.tasks.map((item) => item.id)]),
    [
      ['status:backlog', ['1']],
      ['status:todo', ['2']],
      ['status:in_progress', []],
      ['status:review', []],
      ['status:done', []],
    ]
  )
  assert.deepEqual(groups[2].defaultCreateInput, { status: 'in_progress' })
})

test('agrupamento por prioridade inclui todos os níveis e sem prioridade no final', () => {
  const tasks = [
    task('a', { priority: 'low' }),
    task('b', { priority: 'critical' }),
    task('c', { priority: null }),
  ]

  const { groups } = groupListTasks(tasks, {
    ...DEFAULT_TASKS_FILTER_STATE,
    groupBy: 'priority',
  })

  assert.deepEqual(
    groups.map((group) => [group.key, group.tasks.map((item) => item.id)]),
    [
      ['priority:critical', ['b']],
      ['priority:high', []],
      ['priority:medium', []],
      ['priority:low', ['a']],
      ['priority:none', ['c']],
    ]
  )
  assert.deepEqual(groups[1].defaultCreateInput, { status: 'todo', priority: 'high' })
})

test('agrupamento por responsável ordena membros por nome e coloca sem responsável no final', () => {
  const bruno = member('m2', 'Bruno', 'Silva')
  const ana = member('m1', 'Ana', 'Costa')
  const tasks = [
    task('1', { assigned_to: bruno.id, assignee: bruno }),
    task('2', { assigned_to: null, assignee: null }),
  ]

  const { groups } = groupListTasks(
    tasks,
    { ...DEFAULT_TASKS_FILTER_STATE, groupBy: 'assignee' },
    [bruno, ana]
  )

  assert.deepEqual(
    groups.map((group) => [group.key, group.tasks.map((item) => item.id)]),
    [
      ['assignee:m1', []],
      ['assignee:m2', ['1']],
      ['assignee:unassigned', ['2']],
    ]
  )
  assert.deepEqual(groups[0].defaultCreateInput, { status: 'todo', assigned_to: 'm1' })
  assert.deepEqual(groups[2].defaultCreateInput, { status: 'todo', assigned_to: null })
})

test('agrupamento none retorna grupo único com busca e ordenação aplicadas', () => {
  const tasks = [
    task('1', { title: 'Wireframes', status: 'backlog' }),
    task('2', { title: 'Visual design', status: 'todo' }),
    task('3', { title: 'API auth', status: 'done' }),
  ]

  const { groups, visibleTasks } = groupListTasks(tasks, {
    ...DEFAULT_TASKS_FILTER_STATE,
    search: 'vi',
    sort: 'title',
    groupBy: 'none',
  })

  assert.equal(groups.length, 1)
  assert.equal(groups[0].kind.type, 'none')
  assert.deepEqual(
    visibleTasks.map((item) => item.id),
    ['2']
  )
})

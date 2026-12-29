import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  formatUpcomingDueLabel,
  getDaysUntilDate,
  getOverviewProgress,
  getUpcomingTasks,
} from '../src/features/project-workspace/views/overview/utils/overviewMetrics.ts'

const NOW = new Date(2026, 11, 29, 12, 0, 0) // 29 dez 2026

test('calcula progresso, contagem por status e atrasadas corretamente', () => {
  const tasks = [
    { status: 'backlog', due_date: '2026-12-20' },
    { status: 'backlog', due_date: '2026-12-25' },
    { status: 'todo', due_date: '2027-01-05' },
    { status: 'in_progress', due_date: null },
    { status: 'review', due_date: '2026-12-28' },
    { status: 'done', due_date: '2026-12-10' },
  ]

  const metrics = getOverviewProgress(tasks, NOW)

  assert.equal(metrics.total, 6)
  assert.equal(metrics.done, 1)
  assert.equal(metrics.percent, 17)
  assert.equal(metrics.overdue, 3)
  assert.deepEqual(metrics.counts, {
    backlog: 2,
    todo: 1,
    in_progress: 1,
    review: 1,
    done: 1,
  })
})

test('ordena próximas tarefas por prazo mais próximo, prioridade e exclui concluídas ou sem prazo', () => {
  const tasks = [
    { id: 'done', status: 'done', due_date: '2026-12-01', priority: 'critical', created_at: '' },
    { id: 'nodue', status: 'todo', due_date: null, priority: 'critical', created_at: '' },
    { id: 'later', status: 'todo', due_date: '2027-01-10', priority: 'high', created_at: '' },
    { id: 'same-low', status: 'backlog', due_date: '2026-12-28', priority: 'low', created_at: '' },
    {
      id: 'same-high',
      status: 'backlog',
      due_date: '2026-12-28',
      priority: 'high',
      created_at: '',
    },
    { id: 'oldest', status: 'review', due_date: '2026-12-20', priority: null, created_at: '' },
  ]

  assert.deepEqual(
    getUpcomingTasks(tasks, 6).map((t) => t.id),
    ['oldest', 'same-high', 'same-low', 'later']
  )
  assert.deepEqual(
    getUpcomingTasks(tasks, 2).map((t) => t.id),
    ['oldest', 'same-high']
  )
})

test('formata rótulos relativos de prazo (Ontem, Hoje, Amanhã) e calcula dias restantes', () => {
  assert.equal(formatUpcomingDueLabel(new Date(2026, 11, 28), NOW), 'Ontem')
  assert.equal(formatUpcomingDueLabel(new Date(2026, 11, 29), NOW), 'Hoje')
  assert.equal(formatUpcomingDueLabel(new Date(2026, 11, 30), NOW), 'Amanhã')
  assert.equal(getDaysUntilDate(new Date(2027, 0, 2), NOW), 4)
  assert.equal(getDaysUntilDate(new Date(2026, 11, 27), NOW), -2)
})

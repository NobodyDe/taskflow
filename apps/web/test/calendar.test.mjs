import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  formatCalendarTitle,
  getMonthGridDays,
  getWeekDays,
  navigateCalendar,
  toDateKey,
} from '../src/features/project-workspace/views/calendar/utils/calendarDates.ts'
import { groupProjectsByDate } from '../src/features/project-workspace/views/calendar/utils/groupProjectsByDate.ts'
import { groupCalendarTasks } from '../src/features/project-workspace/views/calendar/utils/groupTasksByDate.ts'
import { DEFAULT_TASKS_FILTER_STATE } from '../src/features/project-workspace/views/utils/applyTaskFilters.ts'
import { newTaskDraft } from '../src/features/tasks/components/create/taskDraft.ts'

function makeTask(id, fields = {}) {
  return {
    id,
    project_id: 'p1',
    parent_task_id: null,
    title: `Tarefa ${id}`,
    description: null,
    status: 'todo',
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
    created_at: '2026-12-01T10:00:00Z',
    updated_at: '2026-12-01T10:00:00Z',
    ...fields,
  }
}

test('grade mensal de dezembro de 2026 começa na segunda 30/11 e termina no domingo 03/01', () => {
  const anchor = new Date(2026, 11, 15)
  const today = new Date(2026, 11, 28)
  const days = getMonthGridDays(anchor, today)

  assert.equal(days.length, 35)
  assert.equal(days[0].key, '2026-11-30')
  assert.equal(days[0].isCurrentMonth, false)
  assert.equal(days[0].weekdayShort, 'Seg')

  assert.equal(days[days.length - 1].key, '2027-01-03')
  assert.equal(days[days.length - 1].isCurrentMonth, false)
  assert.equal(days[days.length - 1].weekdayShort, 'Dom')

  const dec28 = days.find((day) => day.key === '2026-12-28')
  assert.ok(dec28)
  assert.equal(dec28.isCurrentMonth, true)
  assert.equal(dec28.isToday, true)
})

test('grade mensal gera 6 semanas quando o mês precisa e respeita ano bissexto', () => {
  const march2026 = getMonthGridDays(new Date(2026, 2, 10), new Date(2026, 2, 10))
  assert.equal(march2026.length, 42)
  assert.equal(march2026[0].key, '2026-02-23')
  assert.equal(march2026[41].key, '2026-04-05')

  const feb2028 = getMonthGridDays(new Date(2028, 1, 1), new Date(2028, 1, 1))
  assert.ok(feb2028.some((day) => day.key === '2028-02-29' && day.isCurrentMonth))
})

test('grade semanal retorna 7 dias de segunda a domingo atravessando a virada de ano', () => {
  const anchor = new Date(2026, 11, 31)
  const today = new Date(2026, 11, 28)
  const days = getWeekDays(anchor, today)

  assert.equal(days.length, 7)
  assert.deepEqual(
    days.map((day) => day.key),
    [
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]
  )
  assert.equal(days[0].isToday, true)
  assert.equal(days[6].weekdayShort, 'Dom')
})

test('navegação avança e recua meses e semanas corretamente', () => {
  const base = new Date(2026, 11, 28)
  assert.equal(toDateKey(navigateCalendar(base, 'month', 1)), '2027-01-28')
  assert.equal(toDateKey(navigateCalendar(base, 'month', -1)), '2026-11-28')
  assert.equal(toDateKey(navigateCalendar(base, 'week', 1)), '2027-01-04')
  assert.equal(toDateKey(navigateCalendar(base, 'week', -1)), '2026-12-21')
})

test('título do calendário formata mês e intervalo semanal sem duplicar o ano', () => {
  assert.equal(formatCalendarTitle(new Date(2026, 11, 28), 'month'), 'Dezembro 2026')

  const crossYearWeek = formatCalendarTitle(new Date(2026, 11, 28), 'week')
  assert.match(crossYearWeek, /28.*–.*3.*2027$/)
  assert.equal((crossYearWeek.match(/2027/g) ?? []).length, 1)

  const sameMonthWeek = formatCalendarTitle(new Date(2026, 11, 15), 'week')
  assert.match(sameMonthWeek, /^14 – 20 .*2026$/)
})

test('agrupa tarefas no dia exato, respeita filtros e separa tarefas sem prazo ou inválidas', () => {
  const tasks = [
    makeTask('a', { title: 'Sitemap', due_date: '2026-12-08', priority: 'high' }),
    makeTask('b', { title: 'Wireframes', due_date: '2026-12-08', priority: 'low' }),
    makeTask('c', { title: 'QA & launch', due_date: '2027-01-02', priority: 'medium' }),
    makeTask('d', { title: 'Sem prazo', due_date: null, priority: 'high' }),
    makeTask('e', { title: 'Data inválida', due_date: '2026-02-31', priority: 'high' }),
  ]

  const all = groupCalendarTasks(tasks, DEFAULT_TASKS_FILTER_STATE)
  assert.equal(all.visibleTasks.length, 5)
  assert.deepEqual(
    all.tasksByDate.get('2026-12-08')?.map((t) => t.id),
    ['a', 'b']
  )
  assert.deepEqual(
    all.tasksByDate.get('2027-01-02')?.map((t) => t.id),
    ['c']
  )
  assert.deepEqual(
    all.undatedTasks.map((t) => t.id).sort(),
    ['d', 'e']
  )

  const filtered = groupCalendarTasks(tasks, {
    ...DEFAULT_TASKS_FILTER_STATE,
    priorities: ['high'],
  })
  assert.deepEqual(
    filtered.tasksByDate.get('2026-12-08')?.map((t) => t.id),
    ['a']
  )
  assert.equal(filtered.tasksByDate.has('2027-01-02'), false)
})

test('newTaskDraft aceita dueDate inicial para criação a partir de um dia do calendário', () => {
  const draft = newTaskDraft('projeto', 'todo', '2026-12-28')
  assert.equal(draft.due_date, '2026-12-28')
})

test('agrupa projetos nas datas de início (created_at) e conclusão (due_at) com start antes de due', () => {
  const projects = [
    {
      id: 'p1',
      name: 'Beta',
      description: '',
      color_hex: '#5e6ad2',
      status: 'in_progress',
      owner_id: 'u1',
      lead_id: null,
      created_at: '2026-12-10T15:00:00Z',
      due_at: '2026-12-20T15:00:00Z',
      updated_at: '2026-12-10T15:00:00Z',
      tasks_total: 2,
      tasks_done: 1,
      image_url: null,
      tags: [],
    },
    {
      id: 'p2',
      name: 'Alpha',
      description: '',
      color_hex: '#5cba86',
      status: 'planned',
      owner_id: 'u1',
      lead_id: null,
      created_at: '2026-12-20T15:00:00Z',
      due_at: '2026-12-20T18:00:00Z',
      updated_at: '2026-12-20T15:00:00Z',
      tasks_total: 0,
      tasks_done: 0,
      image_url: null,
      tags: [],
    },
  ]

  const grouped = groupProjectsByDate(projects)

  assert.deepEqual(
    grouped.get('2026-12-10')?.map((event) => [event.project.id, event.kind]),
    [['p1', 'start']]
  )
  assert.deepEqual(
    grouped.get('2026-12-20')?.map((event) => [event.project.id, event.kind]),
    [
      ['p2', 'start'],
      ['p2', 'due'],
      ['p1', 'due'],
    ]
  )
})

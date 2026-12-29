import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns'

export type CalendarViewMode = 'month' | 'week'

export interface CalendarDay {
  date: Date
  key: string
  dayNumber: number
  isCurrentMonth: boolean
  isToday: boolean
  weekdayShort: string
  fullLabel: string
}

const WEEK_OPTIONS = { weekStartsOn: 1 as const }

export const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const

const monthYearFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
})

const shortMonthFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'short',
})

const fullDayFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

function capitalize(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text
}

function cleanShortMonth(date: Date): string {
  return capitalize(shortMonthFormatter.format(date).replace(/\.$/, ''))
}

function weekdayLabelFor(date: Date): string {
  const index = (date.getDay() + 6) % 7
  return WEEKDAY_LABELS[index]
}

export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

function buildCalendarDay(date: Date, anchorDate: Date, today: Date): CalendarDay {
  return {
    date,
    key: toDateKey(date),
    dayNumber: date.getDate(),
    isCurrentMonth: isSameMonth(date, anchorDate),
    isToday: isSameDay(date, today),
    weekdayShort: weekdayLabelFor(date),
    fullLabel: capitalize(fullDayFormatter.format(date)),
  }
}

export function getMonthGridDays(anchorDate: Date, today: Date = new Date()): CalendarDay[] {
  const start = startOfWeek(startOfMonth(anchorDate), WEEK_OPTIONS)
  const end = endOfWeek(endOfMonth(anchorDate), WEEK_OPTIONS)

  return eachDayOfInterval({ start, end }).map((date) => buildCalendarDay(date, anchorDate, today))
}

export function getWeekDays(anchorDate: Date, today: Date = new Date()): CalendarDay[] {
  const start = startOfWeek(anchorDate, WEEK_OPTIONS)
  const end = endOfWeek(anchorDate, WEEK_OPTIONS)

  return eachDayOfInterval({ start, end }).map((date) => buildCalendarDay(date, anchorDate, today))
}

export function navigateCalendar(
  anchorDate: Date,
  viewMode: CalendarViewMode,
  direction: -1 | 1
): Date {
  return viewMode === 'month' ? addMonths(anchorDate, direction) : addWeeks(anchorDate, direction)
}

export function formatCalendarTitle(anchorDate: Date, viewMode: CalendarViewMode): string {
  if (viewMode === 'month') {
    const formatted = monthYearFormatter.format(anchorDate).replace(/\s+de\s+/i, ' ')
    return capitalize(formatted)
  }

  const start = startOfWeek(anchorDate, WEEK_OPTIONS)
  const end = endOfWeek(anchorDate, WEEK_OPTIONS)
  const startMonth = cleanShortMonth(start)
  const endMonth = cleanShortMonth(end)
  const endYear = end.getFullYear()

  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()} – ${end.getDate()} ${endMonth}, ${endYear}`
  }

  return `${start.getDate()} ${startMonth} – ${end.getDate()} ${endMonth}, ${endYear}`
}

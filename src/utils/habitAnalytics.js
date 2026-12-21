const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0]

export function toDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setFullYear(year, month - 1, day)
  date.setHours(12, 0, 0, 0)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null
}

export function addDays(dateKey, offset) {
  const date = parseDateKey(dateKey)
  if (!date) return null
  date.setDate(date.getDate() + offset)
  return toDateKey(date)
}

export function fromOffset(offset, date = new Date()) {
  const key = toDateKey(date)
  return parseDateKey(addDays(key, offset))
}

export function getWeekday(dateKey) {
  return parseDateKey(dateKey)?.getDay() ?? null
}

export function getWeekStart(dateKey) {
  const weekday = getWeekday(dateKey)
  return weekday === null ? null : addDays(dateKey, -((weekday + 6) % 7))
}

export function getMonthStart(dateKey) {
  const date = parseDateKey(dateKey)
  if (!date) return null
  date.setDate(1)
  return toDateKey(date)
}

export function formatDateKey(dateKey, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  const date = parseDateKey(dateKey)
  return date ? date.toLocaleDateString(undefined, options) : 'Date unavailable'
}

export function formatSchedule(schedule = []) {
  const selected = WEEKDAY_ORDER.filter((day) => schedule.includes(day))
  if (selected.length === 7) return 'Every day'
  if (!selected.length) return 'No days selected'
  return selected.map((day) => DAY_NAMES[day]).join(', ')
}

export function isPausedOnDate(habit, dateKey) {
  const periods = Array.isArray(habit?.pausePeriods) ? habit.pausePeriods : []
  if (periods.some((period) =>
    period?.start <= dateKey && (!period.end || dateKey < period.end)
  )) return true
  return habit?.status === 'paused' && periods.length === 0
}

export function isArchivedOnDate(habit, dateKey) {
  const periods = Array.isArray(habit?.archivePeriods) ? habit.archivePeriods : []
  if (periods.some((period) =>
    period?.start <= dateKey && (!period.end || dateKey < period.end)
  )) return true
  if (habit?.isArchived && periods.length === 0) {
    return !habit.archivedAt || dateKey >= habit.archivedAt
  }
  return false
}

export function isScheduledOnDate(habit, dateKey) {
  const weekday = getWeekday(dateKey)
  if (weekday === null || dateKey < (habit?.createdAt || '0000-00-00')) return false
  if (!Array.isArray(habit?.schedule) || !habit.schedule.includes(weekday)) return false
  return !isPausedOnDate(habit, dateKey) && !isArchivedOnDate(habit, dateKey)
}

export function isCompleted(habit, dateKey = toDateKey()) {
  return Boolean(habit?.records?.[dateKey])
}

export function getDailySummary(habits, dateKey = toDateKey()) {
  let scheduled = 0
  let completed = 0
  for (const habit of habits) {
    if (!isScheduledOnDate(habit, dateKey)) continue
    scheduled += 1
    if (isCompleted(habit, dateKey)) completed += 1
  }
  return {
    date: dateKey,
    scheduled,
    completed,
    rate: scheduled ? Math.round((completed / scheduled) * 100) : 0,
  }
}

export function getOccurrenceSummary(habits, startDate, endDate, today = toDateKey()) {
  const end = endDate < today ? endDate : today
  let scheduled = 0
  let completed = 0
  for (let dateKey = startDate; dateKey && dateKey <= end; dateKey = addDays(dateKey, 1)) {
    for (const habit of habits) {
      if (!isScheduledOnDate(habit, dateKey)) continue
      scheduled += 1
      if (isCompleted(habit, dateKey)) completed += 1
    }
  }
  return {
    scheduled,
    completed,
    rate: scheduled ? Math.round((completed / scheduled) * 100) : 0,
  }
}

export function getPeriodRange(period, today = toDateKey()) {
  const currentWeekStart = getWeekStart(today)
  const currentMonthStart = getMonthStart(today)
  if (period === 'week-previous') {
    const start = addDays(currentWeekStart, -7)
    return { start, end: addDays(start, 6), label: 'Last week' }
  }
  if (period === 'month-previous') {
    const date = parseDateKey(currentMonthStart)
    date.setDate(0)
    return {
      start: toDateKey(new Date(date.getFullYear(), date.getMonth(), 1, 12)),
      end: toDateKey(date),
      label: 'Last month',
    }
  }
  if (period === 'month-current') {
    return { start: currentMonthStart, end: today, label: 'This month' }
  }
  return { start: currentWeekStart, end: today, label: 'This week' }
}

export function getDailySeries(habits, startDate, endDate, today = toDateKey()) {
  const values = []
  const end = endDate < today ? endDate : today
  for (let dateKey = startDate; dateKey && dateKey <= end; dateKey = addDays(dateKey, 1)) {
    values.push({ date: dateKey, ...getDailySummary(habits, dateKey) })
  }
  return values
}

export function getHabitTotalCompletions(habit, endDate = toDateKey()) {
  return Object.entries(habit?.records || {}).filter(([dateKey, value]) =>
    Boolean(value) && parseDateKey(dateKey) && dateKey <= endDate
  ).length
}

export function getLastCompletionDate(habit, endDate = toDateKey()) {
  const dates = Object.entries(habit?.records || {})
    .filter(([dateKey, value]) => Boolean(value) && parseDateKey(dateKey) && dateKey <= endDate)
    .map(([dateKey]) => dateKey)
    .sort()
  return dates[dates.length - 1] || null
}

export function getCurrentStreak(habit, today = toDateKey()) {
  const createdAt = parseDateKey(habit?.createdAt) ? habit.createdAt : today
  let dateKey = today
  if (isScheduledOnDate(habit, dateKey) && !isCompleted(habit, dateKey)) {
    dateKey = addDays(dateKey, -1)
  }
  let streak = 0
  while (dateKey && dateKey >= createdAt) {
    if (isScheduledOnDate(habit, dateKey)) {
      if (!isCompleted(habit, dateKey)) break
      streak += 1
    }
    dateKey = addDays(dateKey, -1)
  }
  return streak
}

export function getBestHabitStreak(habit, today = toDateKey()) {
  let streak = 0
  let best = 0
  for (let dateKey = habit?.createdAt || today; dateKey && dateKey <= today; dateKey = addDays(dateKey, 1)) {
    if (!isScheduledOnDate(habit, dateKey)) continue
    if (isCompleted(habit, dateKey)) {
      streak += 1
      best = Math.max(best, streak)
    } else {
      streak = 0
    }
  }
  return best
}

export function getHabitMetrics(habit, today = toDateKey()) {
  const period = getOccurrenceSummary([habit], habit?.createdAt || today, today, today)
  return {
    currentStreak: getCurrentStreak(habit, today),
    bestStreak: getBestHabitStreak(habit, today),
    totalCompletions: getHabitTotalCompletions(habit, today),
    lastCompletionDate: getLastCompletionDate(habit, today),
    scheduledOccurrences: period.scheduled,
    completedOccurrences: period.completed,
    completionRate: period.rate,
  }
}

export function getHabitHistory(habit, limit = 28, today = toDateKey()) {
  const createdAt = parseDateKey(habit?.createdAt) ? habit.createdAt : today
  const history = []
  for (let dateKey = today; dateKey && dateKey >= createdAt && history.length < limit; dateKey = addDays(dateKey, -1)) {
    if (!isScheduledOnDate(habit, dateKey)) continue
    history.push({
      date: dateKey,
      completed: isCompleted(habit, dateKey),
      pendingToday: dateKey === today && !isCompleted(habit, dateKey),
    })
  }
  return history
}

export function getWeeklyRecords(habit, today = toDateKey()) {
  return getWeeklyActivity(habit, today).map((day) => day.completed)
}

export function getWeeklyActivity(habit, today = toDateKey()) {
  const start = addDays(today, -6)
  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = addDays(start, index)
    const scheduled = Boolean(dateKey && isScheduledOnDate(habit, dateKey))
    return {
      date: dateKey,
      scheduled,
      completed: scheduled && isCompleted(habit, dateKey),
    }
  })
}

export function getCompletedToday(habits, today = toDateKey()) {
  return getDailySummary(habits, today).completed
}

export function getBestStreak(habits, today = toDateKey()) {
  return Math.max(0, ...habits.map((habit) => getCurrentStreak(habit, today)))
}

export function getWeeklyCompletion(habits, today = toDateKey()) {
  const start = addDays(today, -6)
  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = addDays(start, index)
    const summary = getDailySummary(habits, dateKey)
    return summary.scheduled ? summary.rate : 0
  })
}

export const WEEKDAY_LABELS = WEEKDAY_ORDER.map((day) => ({
  value: day,
  label: DAY_NAMES[day],
  fullLabel: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day],
}))

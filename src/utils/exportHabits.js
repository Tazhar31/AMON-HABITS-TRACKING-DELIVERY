import { formatSchedule, getHabitMetrics, toDateKey } from './habitAnalytics'
import { getHabitCategory } from '../data/habitCategories'

const csvCell = (value) => {
  const text = String(value ?? '')
  const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return `"${safeText.replace(/"/g, '""')}"`
}

function downloadFile(filename, content, type) {
  const file = new Blob([content], { type })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

function createFilename(extension) {
  return `amon-habits-${toDateKey()}.${extension}`
}

export function exportHabitsJson(habits) {
  const payload = {
    exportedAt: new Date().toISOString(),
    habits: habits.map((habit) => ({
      ...habit,
      schedule: [...habit.schedule],
      records: { ...habit.records },
      pausePeriods: habit.pausePeriods.map((period) => ({ ...period })),
      archivePeriods: habit.archivePeriods.map((period) => ({ ...period })),
    })),
  }
  downloadFile(createFilename('json'), JSON.stringify(payload, null, 2), 'application/json;charset=utf-8')
}

export function exportHabitsCsv(habits) {
  const header = [
    'Habit name',
    'Category',
    'Frequency per week',
    'Schedule',
    'Total completions',
    'Current streak',
    'Best streak',
    'Completion rate',
    'Status',
  ]
  const rows = habits.map((habit) => {
    const metrics = getHabitMetrics(habit)
    const status = habit.isArchived ? 'Archived' : habit.status === 'paused' ? 'Paused' : 'Active'
    return [
      habit.title,
      getHabitCategory(habit.category).label,
      habit.schedule.length,
      formatSchedule(habit.schedule),
      metrics.totalCompletions,
      metrics.currentStreak,
      metrics.bestStreak,
      `${metrics.completionRate}%`,
      status,
    ]
  })
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
  downloadFile(createFilename('csv'), `\uFEFF${csv}`, 'text/csv;charset=utf-8')
}

export function exportRecoverySnapshot(storageKey, raw) {
  const filename = `amon-${storageKey}-recovery-${toDateKey()}.json`
  const snapshot = {
    exportedAt: new Date().toISOString(),
    storageKey,
    raw,
  }
  downloadFile(filename, JSON.stringify(snapshot, null, 2), 'application/json;charset=utf-8')
}

import { BookOpen, Dumbbell, GraduationCap, ListChecks, Shapes, Sparkles } from 'lucide-react'
import { parseDateKey, toDateKey } from '../utils/habitAnalytics'

const DEFAULT_SCHEDULES = {
  1: [3],
  2: [2, 5],
  3: [1, 3, 5],
  4: [0, 1, 3, 5],
  5: [1, 2, 3, 4, 5],
  6: [1, 2, 3, 4, 5, 6],
  7: [0, 1, 2, 3, 4, 5, 6],
}

export function getDefaultSchedule(frequency) {
  return [...(DEFAULT_SCHEDULES[frequency] || DEFAULT_SCHEDULES[3])]
}

export const HABIT_CATEGORIES = [
  {
    id: 'physical',
    label: 'Physical Training',
    description: 'Build strength, endurance, and mobility.',
    examples: 'Workouts, running, walking, stretching',
    icon: Dumbbell,
    aliases: ['Fitness', 'Health', 'Workout', 'Running'],
    measurements: [
      { id: 'completion', label: 'Completion only', unit: '' },
      { id: 'minutes', label: 'Minutes', unit: 'min' },
      { id: 'sessions', label: 'Sessions', unit: 'sessions' },
    ],
  },
  {
    id: 'reading',
    label: 'Reading',
    description: 'Make steady progress through books and articles.',
    examples: 'Books, articles, chapters',
    icon: BookOpen,
    aliases: ['Books'],
    measurements: [
      { id: 'completion', label: 'Completion only', unit: '' },
      { id: 'pages', label: 'Pages', unit: 'pages' },
      { id: 'minutes', label: 'Minutes', unit: 'min' },
      { id: 'chapters', label: 'Chapters', unit: 'chapters' },
    ],
  },
  {
    id: 'learning',
    label: 'Learning',
    description: 'Practice a skill and make learning a routine.',
    examples: 'Languages, programming, study',
    icon: GraduationCap,
    aliases: [],
    measurements: [
      { id: 'completion', label: 'Completion only', unit: '' },
      { id: 'minutes', label: 'Minutes', unit: 'min' },
      { id: 'sessions', label: 'Sessions', unit: 'sessions' },
      { id: 'lessons', label: 'Lessons', unit: 'lessons' },
    ],
  },
  {
    id: 'discipline',
    label: 'Discipline',
    description: 'Keep personal routines and commitments consistent.',
    examples: 'Wake-up routine, planning, workspace',
    icon: ListChecks,
    aliases: ['Work'],
    measurements: [
      { id: 'completion', label: 'Completion only', unit: '' },
      { id: 'minutes', label: 'Minutes', unit: 'min' },
    ],
  },
  {
    id: 'growth',
    label: 'Personal Growth',
    description: 'Make space for reflection and personal wellbeing.',
    examples: 'Journaling, meditation, reflection',
    icon: Sparkles,
    aliases: ['Mindfulness', 'Personal'],
    measurements: [
      { id: 'completion', label: 'Completion only', unit: '' },
      { id: 'minutes', label: 'Minutes', unit: 'min' },
      { id: 'sessions', label: 'Sessions', unit: 'sessions' },
    ],
  },
  {
    id: 'custom',
    label: 'Custom',
    description: 'Create a simple routine that fits your own goals.',
    examples: 'Any personal habit',
    icon: Shapes,
    aliases: [],
    measurements: [
      { id: 'completion', label: 'Completion only', unit: '' },
      { id: 'minutes', label: 'Minutes', unit: 'min' },
      { id: 'sessions', label: 'Sessions', unit: 'sessions' },
    ],
  },
]

export function getHabitCategory(category) {
  return HABIT_CATEGORIES.find((item) =>
    item.id === category || item.label === category || item.aliases.includes(category)
  ) || HABIT_CATEGORIES[HABIT_CATEGORIES.length - 1]
}

export function getFrequency(habit) {
  if (Number.isInteger(habit?.frequency) && habit.frequency >= 1 && habit.frequency <= 7) {
    return habit.frequency
  }
  const legacyFrequency = String(habit?.targetFrequency || '').match(/\d+/)
  if (legacyFrequency) {
    const frequency = Number(legacyFrequency[0])
    if (frequency >= 1 && frequency <= 7) return frequency
  }
  if (/weekday/i.test(habit?.targetFrequency || '')) return 5
  if (/daily|every day/i.test(habit?.targetFrequency || '')) return 7
  return 1
}

export function formatFrequency(frequency) {
  return `${frequency} ${frequency === 1 ? 'time' : 'times'} per week`
}

export function normalizeHabit(habit, index = 0) {
  if (!habit || typeof habit !== 'object' || Array.isArray(habit)) {
    return {
      id: `recovered-habit-${index}`,
      title: 'Recovered habit',
      description: 'Some saved habit data could not be interpreted. Review or edit this entry.',
      category: 'Custom',
      schedule: getDefaultSchedule(1),
      frequency: 1,
      targetFrequency: formatFrequency(1),
      measurement: null,
      status: 'active',
      isArchived: false,
      archivedAt: null,
      archivePeriods: [],
      pausePeriods: [],
      notes: '',
      createdAt: toDateKey(),
      updatedAt: toDateKey(),
      records: {},
      recoveryData: { originalValue: habit ?? null },
    }
  }

  const requestedFrequency = getFrequency(habit)
  const schedule = Array.isArray(habit.schedule)
    ? [...new Set(habit.schedule.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))]
    : []
  const normalizedSchedule = schedule.length ? schedule.sort((a, b) => a - b) : getDefaultSchedule(requestedFrequency)
  const frequency = normalizedSchedule.length
  const category = getHabitCategory(typeof habit.category === 'string' ? habit.category : 'Custom')
  const measurement = habit.measurement && typeof habit.measurement === 'object'
    ? habit.measurement
    : null
  const compatibleMeasurement = category.measurements.some((option) => option.id === measurement?.type)
    ? {
      type: measurement.type,
      target: Number.isFinite(Number(measurement.target)) && Number(measurement.target) > 0
        ? Number(measurement.target)
        : null,
    }
    : null
  const recoveryData = habit.recoveryData && typeof habit.recoveryData === 'object' && !Array.isArray(habit.recoveryData)
    ? { ...habit.recoveryData }
    : {}
  if (measurement && !compatibleMeasurement) recoveryData.unmappedMeasurement = measurement
  if (!parseDateKey(habit.createdAt) && habit.createdAt !== undefined) recoveryData.invalidCreatedAt = habit.createdAt
  if (!parseDateKey(habit.updatedAt) && habit.updatedAt !== undefined) recoveryData.invalidUpdatedAt = habit.updatedAt
  const createdAt = parseDateKey(habit.createdAt) ? habit.createdAt : toDateKey()
  const legacyArchived = habit.status === 'archived'
  let isArchived = habit.isArchived === true || legacyArchived
  let archivedAt = isArchived
    ? (parseDateKey(habit.archivedAt) ? habit.archivedAt : (parseDateKey(habit.updatedAt) ? habit.updatedAt : createdAt))
    : null
  const archivePeriods = Array.isArray(habit.archivePeriods)
    ? habit.archivePeriods
      .filter((period) => period && parseDateKey(period.start))
      .map((period) => ({
        start: period.start,
        end: parseDateKey(period.end) ? period.end : null,
      }))
    : []
  if (isArchived && !archivePeriods.some((period) => !period.end)) {
    archivePeriods.push({ start: archivedAt, end: null })
  }
  if (!isArchived && archivePeriods.some((period) => !period.end)) {
    isArchived = true
    archivedAt = archivePeriods.find((period) => !period.end).start
  }
  const pausePeriods = Array.isArray(habit.pausePeriods)
    ? habit.pausePeriods
      .filter((period) => period && parseDateKey(period.start))
      .map((period) => ({
        start: period.start,
        end: parseDateKey(period.end) ? period.end : null,
      }))
    : []
  if (habit.status === 'paused' && !pausePeriods.some((period) => !period.end)) {
    pausePeriods.push({ start: parseDateKey(habit.updatedAt) ? habit.updatedAt : toDateKey(), end: null })
  }
  const records = habit.records && typeof habit.records === 'object' && !Array.isArray(habit.records)
    ? habit.records
    : Array.isArray(habit.completedDates)
      ? Object.fromEntries(habit.completedDates.filter((date) => parseDateKey(date)).map((date) => [date, true]))
      : {}

  return {
    ...habit,
    id: typeof habit.id === 'string' && habit.id ? habit.id : `recovered-habit-${index}`,
    title: typeof habit.title === 'string' && habit.title.trim() ? habit.title : 'Untitled habit',
    description: typeof habit.description === 'string' ? habit.description : '',
    category: typeof habit.category === 'string' ? habit.category : category.label,
    schedule: normalizedSchedule,
    frequency,
    targetFrequency: formatFrequency(frequency),
    measurement: compatibleMeasurement,
    status: pausePeriods.some((period) => !period.end) ? 'paused' : 'active',
    isArchived,
    archivedAt,
    archivePeriods,
    pausePeriods,
    notes: typeof habit.notes === 'string' ? habit.notes.slice(0, 2000) : '',
    createdAt,
    updatedAt: parseDateKey(habit.updatedAt) ? habit.updatedAt : createdAt,
    records,
    ...(Object.keys(recoveryData).length ? { recoveryData } : {}),
  }
}

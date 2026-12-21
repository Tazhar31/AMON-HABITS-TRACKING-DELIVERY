import { getHabitMetrics, isCompleted, isScheduledOnDate, toDateKey } from './habitAnalytics'

export function filterAndSortHabits(
  habits,
  { query = '', category = 'all', status = 'all', sort = 'alphabetical', today = toDateKey() } = {}
) {
  const search = query.trim().toLocaleLowerCase()
  const filtered = habits.filter((habit) => {
    const archived = habit.isArchived === true
    const eligibleToday = isScheduledOnDate(habit, today)
    const matchesStatus = status === 'all'
      ? !archived
      : status === 'active'
        ? !archived && habit.status === 'active'
        : status === 'paused'
          ? !archived && habit.status === 'paused'
          : status === 'archived'
            ? archived
            : status === 'completed-today'
              ? !archived && eligibleToday && isCompleted(habit, today)
              : status === 'incomplete-today'
                ? !archived && eligibleToday && !isCompleted(habit, today)
                : true
    return matchesStatus &&
      (category === 'all' || habit.category === category) &&
      (!search || `${habit.title} ${habit.description} ${habit.category}`.toLocaleLowerCase().includes(search))
  })

  if (sort === 'recent') {
    return filtered.sort((first, second) =>
      (second.createdAt || '').localeCompare(first.createdAt || '') || first.id.localeCompare(second.id)
    )
  }
  if (sort === 'frequency') {
    return filtered.sort((first, second) =>
      second.schedule.length - first.schedule.length || first.id.localeCompare(second.id)
    )
  }
  if (sort === 'alphabetical') {
    return filtered.sort((first, second) =>
      first.title.localeCompare(second.title, undefined, { sensitivity: 'base' }) || first.id.localeCompare(second.id)
    )
  }

  const metrics = new Map(filtered.map((habit) => [habit.id, getHabitMetrics(habit, today)]))
  return filtered.sort((first, second) => {
    const firstMetrics = metrics.get(first.id)
    const secondMetrics = metrics.get(second.id)
    const difference = sort === 'completion-high'
      ? secondMetrics.completionRate - firstMetrics.completionRate
      : sort === 'completion-low'
        ? firstMetrics.completionRate - secondMetrics.completionRate
        : secondMetrics.currentStreak - firstMetrics.currentStreak
    return difference || first.id.localeCompare(second.id)
  })
}

import { fromOffset, toDateKey } from '../utils/habitAnalytics'

const iso = (offset) => toDateKey(fromOffset(offset))

export const initialHabits = [
  {
    id: 'morning-run',
    title: 'Morning Run',
    description: 'Start the day with an energizing 30-minute outdoor run.',
    category: 'Fitness',
    targetFrequency: '5 times a week',
    status: 'active',
    createdAt: '2026-10-08',
    records: Object.fromEntries([-7,-6,-5,-4,-2,-1,0].map((offset) => [iso(offset), true])),
  },
  {
    id: 'deep-work',
    title: 'Deep Work',
    description: 'Protect 90 minutes for focused work without interruptions.',
    category: 'Work',
    targetFrequency: 'Every weekday',
    status: 'active',
    createdAt: '2026-11-03',
    records: Object.fromEntries([-6,-5,-3,-2,0].map((offset) => [iso(offset), true])),
  },
  {
    id: 'read-20-pages',
    title: 'Read 20 Pages',
    description: 'Build a steady reading habit before the evening ends.',
    category: 'Learning',
    targetFrequency: 'Daily',
    status: 'active',
    createdAt: '2026-09-18',
    records: Object.fromEntries([-8,-7,-6,-5,-4,-3,-2].map((offset) => [iso(offset), true])),
  },
  {
    id: 'mindful-breathing',
    title: 'Mindful Breathing',
    description: 'Pause for ten minutes of guided breathing and reflection.',
    category: 'Mindfulness',
    targetFrequency: 'Daily',
    status: 'paused',
    createdAt: '2026-10-21',
    records: Object.fromEntries([-9,-8,-7,-5,-1].map((offset) => [iso(offset), true])),
  },
]

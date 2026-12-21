import { Check, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getWeeklyActivity, isCompleted, isScheduledOnDate, toDateKey } from '../../utils/habitUtils'

export default function HabitCard({ habit, onToggle }) {
  const today = toDateKey()
  const completed = isCompleted(habit, today)
  const scheduled = isScheduledOnDate(habit, today)
  const weekly = getWeeklyActivity(habit, today)
  const completedThisWeek = weekly.filter((day) => day.completed).length
  const scheduledThisWeek = weekly.filter((day) => day.scheduled).length
  const progress = Math.round((completedThisWeek / Math.max(1, scheduledThisWeek)) * 100)

  return (
    <article className="habit-row">
      <div className="flex min-w-0 items-center gap-3">
        <button
          className={`check-button ${completed ? 'check-button-active' : ''}`}
          onClick={() => onToggle(habit.id)}
          disabled={!scheduled}
          aria-label={completed ? `Mark ${habit.title} incomplete` : `Mark ${habit.title} complete`}
          title={scheduled ? undefined : 'Not scheduled today'}
        >
          {completed && <Check size={16} strokeWidth={2.5} />}
        </button>
        <div className="min-w-0">
          <Link to={`/explore/${habit.id}`} className="truncate text-sm font-semibold text-slate-100 hover:text-accent">{habit.title}</Link>
          <p className="mt-1 text-xs text-slate-500">{habit.category}</p>
        </div>
      </div>
      <div className="hidden items-center gap-1.5 sm:flex">
        {weekly.map((day) => (
          <span
            key={day.date}
            className={`week-dot ${day.completed ? 'week-dot-active' : day.scheduled ? 'week-dot-missed' : 'week-dot-unscheduled'}`}
            title={`${day.date}: ${day.completed ? 'complete' : day.scheduled ? 'scheduled, not complete' : 'not scheduled'}`}
          />
        ))}
      </div>
      <div className="hidden min-w-24 sm:block">
        <div className="mb-1.5 flex justify-between text-[10px] text-slate-500"><span>Weekly</span><span>{completedThisWeek}/{scheduledThisWeek} · {progress}%</span></div>
        <div className="h-1 overflow-hidden rounded-full bg-navy-600/60"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${progress}%` }} /></div>
      </div>
      <Link to={`/explore/${habit.id}`} className="icon-button" aria-label={`View ${habit.title}`}><ArrowUpRight size={16} /></Link>
    </article>
  )
}

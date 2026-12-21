import { useEffect, useRef, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { Archive, ArchiveRestore, ArrowLeft, CalendarDays, Check, CheckCircle2, Flame, Pencil, Play, Pause, Target } from 'lucide-react'
import HabitFormModal from '../components/habits/HabitFormModal'
import ConsistencyCalendar from '../components/habits/ConsistencyCalendar'
import { formatFrequency, getHabitCategory } from '../data/habitCategories'
import { formatDateKey, formatSchedule, getHabitHistory, getHabitMetrics, isCompleted, isScheduledOnDate, toDateKey } from '../utils/habitAnalytics'

export default function HabitDetail() {
  const { id } = useParams()
  const { habits, toggleHabit, updateHabit, updateHabitState } = useOutletContext()
  const [editing, setEditing] = useState(false)
  const editButtonRef = useRef(null)
  const wasEditing = useRef(false)
  const habit = habits.find((item) => item.id === id)

  useEffect(() => {
    if (wasEditing.current && !editing) editButtonRef.current?.focus()
    wasEditing.current = editing
  }, [editing])

  if (!habit) return (
    <section className="empty-state min-h-[60vh]">
      <h1 className="text-2xl font-semibold">Habit not found</h1>
      <p>This habit may have been removed or the link is invalid.</p>
      <Link className="primary-button mt-4" to="/explore"><ArrowLeft size={15} />Back to Explore</Link>
    </section>
  )

  const today = toDateKey()
  const category = getHabitCategory(habit.category)
  const metrics = getHabitMetrics(habit, today)
  const history = getHabitHistory(habit, 35, today)
  const todayComplete = isCompleted(habit, today)
  const scheduledToday = isScheduledOnDate(habit, today)
  const statusLabel = habit.isArchived ? 'Archived' : habit.status

  return (
    <div className="habit-detail-page">
      <Link to="/explore" className="mb-6 inline-flex items-center gap-2 text-xs text-slate-500 hover:text-slate-200">
        <ArrowLeft size={15} />Explore Habits
      </Link>
      <section className="detail-hero">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="min-w-0">
            <span className={`status-pill status-${statusLabel.toLowerCase()}`}>{statusLabel}</span>
            <p className="mt-4 text-xs text-slate-500">{category.label} · {formatSchedule(habit.schedule)}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">{habit.title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">{habit.description || 'No description added.'}</p>
          </div>
          <div className="detail-actions">
            <button ref={editButtonRef} type="button" className="secondary-button" onClick={() => setEditing(true)}><Pencil size={15} />Edit habit</button>
            {habit.isArchived ? (
              <button type="button" className="secondary-button" onClick={() => updateHabitState(habit.id, 'restore')}><ArchiveRestore size={15} />Restore</button>
            ) : (
              <button type="button" className="secondary-button" onClick={() => updateHabitState(habit.id, 'archive')}><Archive size={15} />Archive</button>
            )}
            {habit.status === 'paused' ? (
              <button type="button" className="secondary-button" onClick={() => updateHabitState(habit.id, 'resume')}><Play size={15} />Resume</button>
            ) : !habit.isArchived && (
              <button type="button" className="secondary-button" onClick={() => updateHabitState(habit.id, 'pause')}><Pause size={15} />Pause</button>
            )}
            <button
              type="button"
              className={`primary-button ${todayComplete ? '!bg-success !text-navy-950' : ''}`}
              onClick={() => toggleHabit(habit.id)}
              disabled={!scheduledToday}
            >
              {todayComplete ? <CheckCircle2 size={15} /> : <Check size={15} />}
              {!scheduledToday ? 'Not scheduled today' : todayComplete ? 'Completed today' : 'Check in'}
            </button>
          </div>
        </div>
      </section>

      <section className="detail-stats" aria-label="Habit performance">
        {[
          ['Frequency', `${formatFrequency(habit.schedule.length)}`, CalendarDays],
          ['Current streak', `${metrics.currentStreak}`, Flame],
          ['Best streak', `${metrics.bestStreak}`, Flame],
          ['Total completions', metrics.totalCompletions, CheckCircle2],
          ['Scheduled completion', `${metrics.completionRate}%`, Target],
        ].map(([label, value, Icon]) => (
          <div key={label} className="stat-card">
            <div className="flex items-center justify-between"><p className="stat-label">{label}</p><Icon size={17} className="text-slate-600" /></div>
            <p className="mt-4 text-xl font-semibold">{value}</p>
          </div>
        ))}
      </section>

      <section className="detail-grid">
        <section className="panel detail-info-panel">
          <div className="panel-header"><div><p className="panel-eyebrow">Habit setup</p><h2 className="panel-title">Your routine</h2></div></div>
          <dl className="detail-information">
            <div><dt>Category</dt><dd>{category.label}</dd></div>
            <div><dt>Weekly schedule</dt><dd>{formatSchedule(habit.schedule)}</dd></div>
            <div><dt>Measurement</dt><dd>{habit.measurement?.type && habit.measurement.type !== 'completion'
              ? `${category.measurements.find((item) => item.id === habit.measurement.type)?.label || habit.measurement.type}${habit.measurement.target ? ` · ${habit.measurement.target}` : ''}`
              : 'Completion only'}</dd></div>
            <div><dt>Last completion</dt><dd>{metrics.lastCompletionDate ? formatDateKey(metrics.lastCompletionDate) : 'No completions yet'}</dd></div>
          </dl>
          <div className="habit-notes-panel">
            <p className="panel-eyebrow">Personal notes</p>
            {habit.notes
              ? <p className="habit-notes-content">{habit.notes}</p>
              : <p className="habit-notes-empty">No notes yet. Add a reflection when you edit this habit.</p>}
          </div>
        </section>
        <section className="panel detail-heatmap-panel">
          <ConsistencyCalendar habits={[habit]} title="Habit history" />
        </section>
      </section>

      <section className="panel detail-history-panel">
        <div className="panel-header">
          <div><p className="panel-eyebrow">History</p><h2 className="panel-title">Recent scheduled occurrences</h2></div>
          <span className="detail-history-total">{metrics.totalCompletions} total completions</span>
        </div>
        <p className="detail-history-note">Only scheduled occurrences appear here. Unscheduled and paused days are not counted as missed.</p>
        {history.length ? (
          <ol className="history-list">
            {history.map((item) => (
              <li key={item.date} className="history-list-item">
                <span className={`history-status-dot ${item.completed ? 'history-status-complete' : item.pendingToday ? 'history-status-pending' : 'history-status-missed'}`} />
                <span>{formatDateKey(item.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                <strong>{item.completed ? 'Completed' : item.pendingToday ? 'Scheduled today' : 'Missed scheduled day'}</strong>
              </li>
            ))}
          </ol>
        ) : (
          <div className="detail-history-empty">No scheduled occurrences or completion history yet.</div>
        )}
      </section>

      {editing && (
        <HabitFormModal
          key={habit.id}
          habit={habit}
          onSave={(data) => updateHabit(habit.id, data)}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  )
}

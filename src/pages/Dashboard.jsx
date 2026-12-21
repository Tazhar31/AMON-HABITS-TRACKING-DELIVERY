import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useOutletContext, Link } from 'react-router-dom'
import { Check, CheckCircle2, Flame, ListChecks, Plus, RefreshCw, Target } from 'lucide-react'
import StatCard from '../components/common/StatCard'
import HabitCard from '../components/habits/HabitCard'
import ConsistencyCalendar from '../components/habits/ConsistencyCalendar'
import { useToday } from '../hooks/useToday'
import { fetchDailyQuote } from '../services/api'
import {
  formatSchedule,
  getBestStreak,
  getDailySummary,
  getOccurrenceSummary,
  getPeriodRange,
  isCompleted,
  isScheduledOnDate,
} from '../utils/habitUtils'

const AnalyticsReport = lazy(() => import('../components/charts/AnalyticsReport'))

function getValidatedQuote() {
  return fetchDailyQuote().then((result) => {
    if (typeof result?.quote !== 'string' || typeof result?.author !== 'string') {
      throw new Error('The daily insight response was incomplete')
    }
    return result
  })
}

export default function Dashboard() {
  const {
    habits,
    toggleHabit,
    profile,
    theme,
    dailyFocusId,
    setDailyFocus,
  } = useOutletContext()
  const [quote, setQuote] = useState(null)
  const [quoteLoading, setQuoteLoading] = useState(true)
  const [quoteError, setQuoteError] = useState(false)
  const { now, today } = useToday()

  useEffect(() => {
    let active = true
    getValidatedQuote().then((result) => {
      if (active) setQuote(result)
    }).catch(() => {
      if (active) {
        setQuoteError(true)
        setQuote(null)
      }
    }).finally(() => {
      if (active) setQuoteLoading(false)
    })
    return () => { active = false }
  }, [])
  const refreshQuote = () => {
    setQuoteLoading(true)
    setQuoteError(false)
    getValidatedQuote().then(setQuote).catch(() => {
      setQuoteError(true)
      setQuote(null)
    }).finally(() => setQuoteLoading(false))
  }

  const todaySummary = useMemo(() => getDailySummary(habits, today), [habits, today])
  const activeHabits = useMemo(
    () => habits.filter((habit) => habit.status === 'active' && !habit.isArchived),
    [habits]
  )
  const todaysHabits = useMemo(
    () => activeHabits.filter((habit) => isScheduledOnDate(habit, today)),
    [activeHabits, today]
  )
  const focusedHabit = activeHabits.find((habit) => habit.id === dailyFocusId)
  const currentWeek = getPeriodRange('week-current', today)
  const weeklySummary = useMemo(
    () => getOccurrenceSummary(habits, currentWeek.start, currentWeek.end, today),
    [habits, currentWeek.start, currentWeek.end, today]
  )
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const bestCurrentStreak = useMemo(() => getBestStreak(activeHabits, today), [activeHabits, today])

  return (
    <div className="dashboard-page">
      <section className="dashboard-heading">
        <div>
          <p className="dashboard-date">{dateLabel}</p>
          <h1 className="text-3xl font-semibold tracking-tight">{greeting}, {profile.displayName}.</h1>
          <p className="mt-1.5 text-sm text-slate-500">A steady rhythm is built one day at a time.</p>
        </div>
        <Link to="/manage" className="primary-button"><Plus size={16} />Add habit</Link>
      </section>

      <section className="dashboard-stats" aria-label="Consistency overview">
        <StatCard label="Active habits" value={activeHabits.length} detail="Ready for today's check-in" icon={ListChecks} accent="blue" />
        <StatCard label="Scheduled today" value={todaySummary.scheduled} detail="Habits on today's plan" icon={Target} accent="blue" />
        <StatCard label="Completed today" value={`${todaySummary.completed} / ${todaySummary.scheduled}`} detail={`${todaySummary.rate}% of scheduled habits`} icon={CheckCircle2} accent="green" />
        <StatCard label="This week" value={`${weeklySummary.rate}%`} detail={`${weeklySummary.completed} / ${weeklySummary.scheduled} scheduled`} icon={Target} accent="green" />
        <StatCard label="Current streak" value={`${bestCurrentStreak}`} detail="Best active habit streak" icon={Flame} accent="amber" />
      </section>

      <section className="dashboard-grid dashboard-grid-focus">
        <section className="panel daily-focus-panel" aria-labelledby="daily-focus-title">
          <div className="panel-header">
            <div><p className="panel-eyebrow">Daily focus</p><h2 className="panel-title" id="daily-focus-title">One thing to prioritize</h2></div>
            <Target size={17} className="text-accent" />
          </div>
          <label className="form-label" htmlFor="daily-focus-select">Choose an active habit</label>
          <select
            id="daily-focus-select"
            className="form-input focus-select"
            value={dailyFocusId}
            onChange={(event) => setDailyFocus(event.target.value)}
          >
            <option value="">No daily focus</option>
            {activeHabits.map((habit) => <option key={habit.id} value={habit.id}>{habit.title}</option>)}
          </select>
          {focusedHabit ? (
            <div className="focus-habit">
              <div className="focus-habit-copy">
                <p className="focus-category">{focusedHabit.category} · {formatSchedule(focusedHabit.schedule)}</p>
                <h3>{focusedHabit.title}</h3>
                <p>{isScheduledOnDate(focusedHabit, today)
                  ? isCompleted(focusedHabit, today) ? 'Completed for today.' : 'Scheduled for today.'
                  : 'Not scheduled today. Your focus is saved for today.'}</p>
              </div>
              <button
                type="button"
                className={`check-button focus-check ${isCompleted(focusedHabit, today) ? 'check-button-active' : ''}`}
                onClick={() => toggleHabit(focusedHabit.id)}
                disabled={!isScheduledOnDate(focusedHabit, today)}
                aria-label={isCompleted(focusedHabit, today) ? `Mark ${focusedHabit.title} incomplete` : `Mark ${focusedHabit.title} complete`}
              >
                {isCompleted(focusedHabit, today) ? <CheckCircle2 size={17} /> : <Check size={17} />}
              </button>
            </div>
          ) : (
            <p className="focus-empty">{activeHabits.length
              ? 'Select one of your active habits as today’s priority.'
              : 'Create or resume an active habit to set a daily focus.'}</p>
          )}
          {dailyFocusId && (
            <button type="button" className="text-button mt-3" onClick={() => setDailyFocus('')}>Remove focus</button>
          )}
        </section>

        <section className="panel dashboard-heatmap-panel">
          <ConsistencyCalendar habits={habits} title="Activity" />
        </section>
      </section>

      <section className="dashboard-grid dashboard-grid-today">
        <section className="panel dashboard-today-panel">
          <div className="panel-header">
            <div><p className="panel-eyebrow">Today</p><h2 className="panel-title">Scheduled habits</h2></div>
            <Link to="/explore" className="text-xs font-medium text-accent hover:text-slate-100">Explore</Link>
          </div>
          <div className="divide-y divide-navy-600/60">
            {todaysHabits.length ? todaysHabits.map((habit) => (
              <HabitCard key={habit.id} habit={habit} onToggle={toggleHabit} />
            )) : (
              <div className="today-empty-state">
                <p>{activeHabits.length ? 'Nothing is scheduled for today.' : 'No active habits yet.'}</p>
                <Link to="/manage" className="text-xs font-medium text-accent">{activeHabits.length ? 'Review your weekly schedules' : 'Create your first habit'}</Link>
              </div>
            )}
          </div>
        </section>

        <section className="panel daily-insight-panel">
          <div className="flex items-center justify-between">
            <div><p className="panel-eyebrow">Daily insight</p><h2 className="panel-title">A thought for today</h2></div>
            <button className="icon-button" onClick={refreshQuote} aria-label="Refresh quote" disabled={quoteLoading}>
              <RefreshCw size={15} className={quoteLoading ? 'animate-spin' : ''} />
            </button>
          </div>
          {quoteLoading ? (
            <div className="space-y-3" aria-label="Loading daily insight">
              <div className="h-4 w-11/12 animate-pulse rounded bg-navy-600/50" />
              <div className="h-4 w-8/12 animate-pulse rounded bg-navy-600/50" />
            </div>
          ) : quoteError ? (
            <div className="quote-fallback"><p>Progress grows through the small promises you keep to yourself.</p><span>Daily reminder</span></div>
          ) : (
            <blockquote className="quote-content">
              <p>“{quote.quote}”</p>
              <footer>{quote.author}</footer>
            </blockquote>
          )}
        </section>
      </section>

      <Suspense fallback={<section className="panel report-loading" role="status">Preparing your consistency report…</section>}>
        <AnalyticsReport habits={habits} theme={theme} />
      </Suspense>
    </div>
  )
}

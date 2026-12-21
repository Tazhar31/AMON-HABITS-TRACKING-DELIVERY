import { useMemo, useState } from 'react'
import { addDays, formatDateKey, getDailySummary, getWeekStart, parseDateKey, toDateKey } from '../../utils/habitAnalytics'

const WEEKS = 26

function getIntensity(summary) {
  if (!summary.scheduled || !summary.completed) return 0
  if (summary.rate < 30) return 1
  if (summary.rate < 60) return 2
  if (summary.rate < 100) return 3
  return 4
}

export default function ConsistencyCalendar({ habits, title = 'Consistency history' }) {
  const [selectedDate, setSelectedDate] = useState('')
  const today = toDateKey()
  const start = addDays(getWeekStart(today), -(WEEKS - 1) * 7)
  const cells = useMemo(() => Array.from({ length: WEEKS * 7 }, (_, index) => {
    const date = addDays(start, index)
    const summary = getDailySummary(habits, date)
    const future = date > today
    const weekday = parseDateKey(date).getDay()
    return {
      date,
      summary,
      future,
      weekday,
      scheduled: summary.scheduled > 0,
      intensity: future ? 0 : getIntensity(summary),
    }
  }), [habits, start, today])
  const months = useMemo(() => cells.reduce((labels, cell, index) => {
    const date = parseDateKey(cell.date)
    if (date.getDate() <= 7 && (index === 0 || date.getMonth() !== parseDateKey(cells[index - 1].date).getMonth())) {
      labels.push({ label: date.toLocaleDateString(undefined, { month: 'short' }), column: Math.floor(index / 7) + 1 })
    }
    return labels
  }, []), [cells])
  const selected = cells.find((cell) => cell.date === selectedDate)
  const dayLabels = [
    { row: 1, label: 'Mon' },
    { row: 3, label: 'Wed' },
    { row: 5, label: 'Fri' },
  ]

  return (
    <div className="heatmap-card">
      <div className="heatmap-heading">
        <div>
          <p className="panel-eyebrow">{title}</p>
          <h2 className="panel-title">Last six months</h2>
        </div>
      </div>
      <div className="heatmap-scroll" role="region" aria-label="Habit completion heatmap. Select a date to view details." tabIndex={0}>
        <div className="heatmap-layout">
          <div className="heatmap-day-labels" aria-hidden="true">
            {dayLabels.map(({ row, label }) => <span key={row} style={{ gridRow: row }}>{label}</span>)}
          </div>
          <div>
            <div className="heatmap-months" style={{ gridTemplateColumns: `repeat(${WEEKS}, 11px)` }}>
              {months.map(({ label, column }, index) => <span key={`${label}-${index}`} style={{ gridColumnStart: column }}>{label}</span>)}
            </div>
            <div className="heatmap-grid">
              {cells.map(({ date, summary, future, scheduled, intensity }) => {
                const done = summary.completed
                const scheduleText = scheduled
                  ? `${done} of ${summary.scheduled} scheduled ${summary.scheduled === 1 ? 'habit' : 'habits'} completed (${summary.rate}%)`
                  : 'No habits scheduled'
                const ariaLabel = `${formatDateKey(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}. ${future ? 'Future date' : scheduleText}.`
                const cellClass = [
                  'heatmap-cell',
                  `heatmap-intensity-${intensity}`,
                  !scheduled && !future ? 'heatmap-unscheduled' : '',
                  future ? 'heatmap-future' : '',
                  date === today ? 'heatmap-today' : '',
                ].filter(Boolean).join(' ')
                return (
                  <button
                    key={date}
                    type="button"
                    className={cellClass}
                    aria-label={ariaLabel}
                    aria-pressed={selectedDate === date}
                    title={`${formatDateKey(date)} · ${future ? 'Future date' : scheduleText}`}
                    disabled={future}
                    onClick={() => setSelectedDate(date)}
                  />
                )
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="heatmap-footer">
        {selected ? (
          <p className="heatmap-selected-detail" aria-live="polite">
            <strong>{formatDateKey(selected.date, { weekday: 'short', month: 'short', day: 'numeric' })}</strong>
            {selected.scheduled
              ? ` · ${selected.summary.completed} of ${selected.summary.scheduled} scheduled · ${selected.summary.rate}%`
              : ' · No scheduled habits'}
          </p>
        ) : <p className="heatmap-selected-detail">Select a day to see scheduled and completed habits.</p>}
        <div className="heatmap-legend" aria-label="Heatmap intensity">
          <span>Less</span>
          {Array.from({ length: 5 }, (_, index) => <i key={index} className={`heatmap-cell heatmap-intensity-${index}`} />)}
          <span>More</span>
        </div>
      </div>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js'
import { ArrowDownRight, ArrowUpRight, BarChart3 } from 'lucide-react'
import {
  addDays,
  formatDateKey,
  getDailySeries,
  getOccurrenceSummary,
  getPeriodRange,
  parseDateKey,
  toDateKey,
} from '../../utils/habitAnalytics'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

const periods = [
  ['week-current', 'This week'],
  ['week-previous', 'Last week'],
  ['month-current', 'This month'],
  ['month-previous', 'Last month'],
]

function getComparisonRange(period, range) {
  if (period.startsWith('week')) {
    return {
      start: addDays(range.start, -7),
      end: addDays(range.end, -7),
    }
  }
  const startDate = parseDateKey(range.start)
  const priorStart = new Date(startDate.getFullYear(), startDate.getMonth() - 1, 1, 12)
  const comparisonStart = toDateKey(priorStart)
  if (period === 'month-previous') {
    const lastDate = new Date(startDate.getFullYear(), startDate.getMonth(), 0, 12)
    return { start: comparisonStart, end: toDateKey(lastDate) }
  }
  const elapsedDays = Number(range.end.slice(-2))
  const priorLast = new Date(priorStart.getFullYear(), priorStart.getMonth() + 1, 0, 12)
  const comparisonDays = Math.min(elapsedDays, priorLast.getDate())
  return { start: comparisonStart, end: addDays(comparisonStart, comparisonDays - 1) }
}

export default function AnalyticsReport({ habits, theme }) {
  const [period, setPeriod] = useState('week-current')
  const today = toDateKey()
  const range = useMemo(() => getPeriodRange(period, today), [period, today])
  const comparisonRange = useMemo(() => getComparisonRange(period, range), [period, range])
  const summary = useMemo(
    () => getOccurrenceSummary(habits, range.start, range.end, today),
    [habits, range.start, range.end, today]
  )
  const comparison = useMemo(
    () => getOccurrenceSummary(habits, comparisonRange.start, comparisonRange.end, today),
    [habits, comparisonRange.start, comparisonRange.end, today]
  )
  const series = useMemo(
    () => getDailySeries(habits, range.start, range.end, today),
    [habits, range.start, range.end, today]
  )
  const performers = useMemo(() => habits
    .map((habit) => ({
      habit,
      metrics: getOccurrenceSummary([habit], range.start, range.end, today),
    }))
    .filter(({ metrics }) => metrics.scheduled > 0)
    .sort((first, second) => second.metrics.rate - first.metrics.rate || first.habit.title.localeCompare(second.habit.title)), [habits, range.start, range.end, today])
  const best = performers[0]
  const needsAttention = performers.length ? performers[performers.length - 1] : null
  const difference = summary.rate - comparison.rate
  const colors = theme === 'light'
    ? { accent: '#7188A2', grid: 'rgba(39,53,72,.09)', muted: '#929EAC', tooltip: '#FFFFFF', text: '#273548', border: '#E1E6EC' }
    : { accent: '#8299AE', grid: 'rgba(164,175,188,.12)', muted: '#929EAC', tooltip: '#263449', text: '#E4E8ED', border: '#303E50' }
  const labels = series.map(({ date }) => formatDateKey(date, period.startsWith('week')
    ? { weekday: 'short' }
    : { month: 'short', day: 'numeric' }))
  const data = {
    labels,
    datasets: [{
      data: series.map((item) => item.scheduled ? item.rate : null),
      borderColor: colors.accent,
      backgroundColor: 'transparent',
      tension: 0.3,
      pointRadius: 2,
      pointHoverRadius: 5,
      pointBackgroundColor: colors.accent,
      borderWidth: 2,
      spanGaps: false,
    }],
  }
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (item) => {
            const value = series[item.dataIndex]
            return value?.scheduled
              ? `${value.completed} / ${value.scheduled} scheduled · ${value.rate}%`
              : 'No habits scheduled'
          },
        },
        backgroundColor: colors.tooltip,
        borderColor: colors.border,
        borderWidth: 1,
        titleColor: colors.text,
        bodyColor: colors.text,
        displayColors: false,
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: colors.muted, font: { size: 10 }, maxTicksLimit: period.startsWith('week') ? 7 : 10 },
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: colors.grid },
        border: { display: false },
        ticks: { stepSize: 25, color: colors.muted, font: { size: 10 }, callback: (value) => `${value}%` },
      },
    },
  }
  const comparisonText = !comparison.scheduled
    ? 'No scheduled data in the comparison period'
    : `${difference > 0 ? '+' : ''}${difference} percentage points vs previous period`

  return (
    <section className="panel analytics-report" aria-labelledby="analytics-report-title">
      <div className="panel-header analytics-report-heading">
        <div>
          <p className="panel-eyebrow">Reports</p>
          <h2 className="panel-title" id="analytics-report-title">Consistency over time</h2>
        </div>
        <label className="select-field report-period-select">
          <span className="sr-only">Choose report period</span>
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            {periods.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="report-period-caption">
        <span>{formatDateKey(range.start, { month: 'short', day: 'numeric' })} – {formatDateKey(range.end, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        <span>{comparisonText}</span>
      </div>
      <div className="report-summary-grid">
        <div className="report-summary-item">
          <span>Scheduled</span>
          <strong>{summary.scheduled}</strong>
        </div>
        <div className="report-summary-item">
          <span>Completed</span>
          <strong>{summary.completed}</strong>
        </div>
        <div className="report-summary-item">
          <span>Completion rate</span>
          <strong>{summary.rate}%</strong>
        </div>
      </div>
      <div className="report-chart-wrap">
        {summary.scheduled ? <Line data={data} options={options} /> : (
          <div className="report-empty-chart"><BarChart3 size={20} /><span>No scheduled habits in this period.</span></div>
        )}
      </div>
      <div className="report-performers">
        <div className="report-performer">
          <span className="report-performer-icon report-performer-positive"><ArrowUpRight size={15} /></span>
          <div><p>Most consistent</p><strong>{best ? best.habit.title : 'Not enough data'}</strong></div>
          <span className="report-performer-rate">{best ? `${best.metrics.rate}%` : '—'}</span>
        </div>
        <div className="report-performer">
          <span className="report-performer-icon report-performer-attention"><ArrowDownRight size={15} /></span>
          <div><p>Needs attention</p><strong>{needsAttention ? needsAttention.habit.title : 'Not enough data'}</strong></div>
          <span className="report-performer-rate">{needsAttention ? `${needsAttention.metrics.rate}%` : '—'}</span>
        </div>
      </div>
    </section>
  )
}

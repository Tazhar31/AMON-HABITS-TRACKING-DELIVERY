import { useMemo, useState } from 'react'
import { useOutletContext, Link } from 'react-router-dom'
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react'
import { formatSchedule, getCurrentStreak, getWeeklyRecords } from '../utils/habitUtils'
import { filterAndSortHabits } from '../utils/habitQuery'

export default function Explore() {
  const { habits } = useOutletContext()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('alphabetical')
  const categories = ['all', ...new Set(habits.map((habit) => habit.category))]
  const filtered = useMemo(() => filterAndSortHabits(habits, {
    query: search,
    category,
    status,
    sort,
  }), [habits, search, category, status, sort])
  const reset = () => {
    setSearch('')
    setCategory('all')
    setStatus('all')
    setSort('alphabetical')
  }
  const hasFilters = Boolean(search || category !== 'all' || status !== 'all' || sort !== 'alphabetical')

  return (
    <div>
      <section className="page-heading">
        <div>
          <p className="panel-eyebrow">Library</p>
          <h1 className="text-3xl font-semibold tracking-tight">Explore Habits</h1>
          <p className="manage-intro">Browse routines and open a habit to review its schedule and history.</p>
        </div>
      </section>
      <section className="explore-filters" aria-label="Search, filter, and sort habits">
        <label className="search-field">
          <Search size={16} />
          <span className="sr-only">Search habits by name, description, or category</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search habits" />
        </label>
        <label className="select-field">
          <SlidersHorizontal size={15} />
          <span className="sr-only">Filter habits by category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item} value={item}>{item === 'all' ? 'All categories' : item}</option>)}
          </select>
        </label>
        <label className="select-field">
          <span className="sr-only">Filter habits by status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All active and paused</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <label className="select-field">
          <span className="sr-only">Sort habits</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="alphabetical">Alphabetical</option>
            <option value="recent">Recently created</option>
            <option value="frequency">Most scheduled</option>
            <option value="completion-high">Highest completion rate</option>
            <option value="completion-low">Lowest completion rate</option>
            <option value="streak">Longest current streak</option>
          </select>
        </label>
        {hasFilters && <button type="button" className="clear-filters-button" onClick={reset}>Reset filters</button>}
      </section>

      {filtered.length ? (
        <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((habit) => {
            const weekly = getWeeklyRecords(habit)
            const statusLabel = habit.isArchived ? 'Archived' : habit.status
            return (
              <Link key={habit.id} to={`/explore/${habit.id}`} className={`habit-card ${habit.isArchived ? 'habit-card-archived' : ''}`}>
                <div className="flex items-start justify-between">
                  <span className={`status-pill status-${statusLabel.toLowerCase()}`}>{statusLabel}</span>
                  <ArrowUpRight size={17} className="text-slate-600" />
                </div>
                <div className="mt-7">
                  <p className="text-[11px] text-slate-500">{habit.category}</p>
                  <h2 className="mt-1 text-lg font-semibold">{habit.title}</h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{habit.description}</p>
                  <p className="mt-3 text-[10px] text-slate-500">{formatSchedule(habit.schedule)}</p>
                </div>
                <div className="mt-5 flex items-end justify-between border-t border-navy-600/60 pt-4">
                  <div className="flex gap-1" aria-label="Completed scheduled check-ins over the last seven days">
                    {weekly.map((done, index) => <span key={index} className={`week-dot ${done ? 'week-dot-active' : ''}`} />)}
                  </div>
                  <p className="text-right">
                    <span className="block text-lg font-semibold">{getCurrentStreak(habit)}</span>
                    <span className="text-[10px] text-slate-600">scheduled streak</span>
                  </p>
                </div>
              </Link>
            )
          })}
        </section>
      ) : (
        <section className="empty-state">
          <Search size={24} />
          <h2>{habits.length ? 'No habits found' : 'Your library is empty'}</h2>
          <p>{habits.length ? 'Try another search or filter combination.' : 'Create a habit to begin building your library.'}</p>
          {hasFilters
            ? <button type="button" className="secondary-button mt-4" onClick={reset}>Reset filters</button>
            : <Link to="/manage" className="primary-button mt-4">Create a habit</Link>}
        </section>
      )}
    </div>
  )
}

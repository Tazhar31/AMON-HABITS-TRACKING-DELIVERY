import { useEffect, useMemo, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Activity,
  Archive,
  ArchiveRestore,
  CalendarDays,
  CheckCircle2,
  Download,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import ConfirmDialog from '../components/common/ConfirmDialog'
import StatCard from '../components/common/StatCard'
import HabitFormModal from '../components/habits/HabitFormModal'
import { getFrequency, getHabitCategory, HABIT_CATEGORIES } from '../data/habitCategories'
import { formatDateKey, formatSchedule, getDailySummary, getHabitMetrics, getOccurrenceSummary, getPeriodRange } from '../utils/habitAnalytics'
import { filterAndSortHabits } from '../utils/habitQuery'
import { exportHabitsCsv, exportHabitsJson } from '../utils/exportHabits'

const SORT_OPTIONS = [
  ['alphabetical', 'Alphabetical'],
  ['recent', 'Recently created'],
  ['frequency', 'Most scheduled'],
  ['completion-high', 'Highest completion rate'],
  ['completion-low', 'Lowest completion rate'],
  ['streak', 'Longest current streak'],
]

export default function Manage() {
  const { habits, createHabit, updateHabit, deleteHabit, restoreHabit, updateHabitState } = useOutletContext()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState('alphabetical')
  const [formModal, setFormModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState('')
  const [undoItems, setUndoItems] = useState([])
  const createButtonRef = useRef(null)
  const formTriggerRef = useRef(null)
  const deleteTriggerRef = useRef(null)
  const undoTimersRef = useRef(new Map())

  const categoryOptions = useMemo(() => [
    ...HABIT_CATEGORIES.map((category) => category.label),
    ...habits.map((habit) => habit.category),
  ].filter((label, index, list) => list.indexOf(label) === index), [habits])

  const filteredHabits = useMemo(() => filterAndSortHabits(habits, {
    query: search,
    category: categoryFilter,
    status: statusFilter,
    sort,
  }), [habits, search, categoryFilter, statusFilter, sort])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    if (formModal || !formTriggerRef.current) return
    const trigger = formTriggerRef.current
    formTriggerRef.current = null
    if (trigger.isConnected) trigger.focus()
    else createButtonRef.current?.focus()
  }, [formModal])

  useEffect(() => {
    if (deleteTarget || !deleteTriggerRef.current) return
    const trigger = deleteTriggerRef.current
    deleteTriggerRef.current = null
    if (trigger.isConnected) trigger.focus()
    else createButtonRef.current?.focus()
  }, [deleteTarget])

  useEffect(() => () => {
    undoTimersRef.current.forEach((timer) => window.clearTimeout(timer))
    undoTimersRef.current.clear()
  }, [])

  const openCreate = (event) => {
    formTriggerRef.current = event.currentTarget
    setFormModal({ mode: 'create', habit: null })
  }

  const openEdit = (habit, event) => {
    formTriggerRef.current = event.currentTarget
    setFormModal({ mode: 'edit', habit })
  }

  const requestDelete = (habit, event) => {
    deleteTriggerRef.current = event.currentTarget
    setDeleteTarget(habit)
  }

  const queueUndo = (habit) => {
    const undoId = `${habit.id}-${Date.now()}`
    setUndoItems((current) => [{ undoId, habit }, ...current])
    const timer = window.setTimeout(() => {
      setUndoItems((current) => current.filter((item) => item.undoId !== undoId))
      undoTimersRef.current.delete(undoId)
    }, 8000)
    undoTimersRef.current.set(undoId, timer)
  }

  const undoDelete = (item) => {
    const timer = undoTimersRef.current.get(item.undoId)
    if (!timer) return
    window.clearTimeout(timer)
    undoTimersRef.current.delete(item.undoId)
    restoreHabit(item.habit)
    setUndoItems((current) => current.filter((entry) => entry.undoId !== item.undoId))
    setToast(`${item.habit.title} restored`)
  }

  const clearFilters = () => {
    setSearch('')
    setCategoryFilter('all')
    setStatusFilter('all')
    setSort('alphabetical')
  }
  const hasFilters = Boolean(search || categoryFilter !== 'all' || statusFilter !== 'all' || sort !== 'alphabetical')
  const activeCount = habits.filter((habit) => habit.status === 'active' && !habit.isArchived).length
  const todaySummary = getDailySummary(habits)
  const currentWeek = getPeriodRange('week-current')

  return (
    <div className="manage-page">
      {toast && <div className="toast" role="status">{toast}</div>}
      {undoItems.length > 0 && (
        <div className="toast-stack" aria-live="polite" aria-relevant="additions text">
          {undoItems.map((item) => (
            <div className="toast undo-toast" role="status" key={item.undoId}>
              <span><strong>{item.habit.title}</strong> deleted.</span>
              <button type="button" className="toast-undo-button" onClick={() => undoDelete(item)}>Undo</button>
            </div>
          ))}
        </div>
      )}
      <section className="page-heading manage-heading">
        <div>
          <p className="panel-eyebrow">Workspace</p>
          <h1 className="text-3xl font-semibold tracking-tight">Manage Habits</h1>
          <p className="manage-intro">Organize routines, choose your days, and keep your progress in view.</p>
        </div>
        <button ref={createButtonRef} className="primary-button create-habit-button" onClick={openCreate}>
          <Plus size={16} />Create Habit
        </button>
      </section>

      <section className="manage-stats" aria-label="Habit summary">
        <StatCard label="Active habits" value={activeCount} detail="Available to check in" icon={Activity} accent="blue" />
        <StatCard label="Scheduled today" value={todaySummary.scheduled} detail="Routines on today's schedule" icon={CalendarDays} accent="green" />
        <StatCard label="Completed today" value={`${todaySummary.completed} / ${todaySummary.scheduled}`} detail={`${todaySummary.rate}% of scheduled habits`} icon={CheckCircle2} accent="amber" />
      </section>

      <section className="manage-list-section">
        <div className="manage-list-heading">
          <div>
            <p className="panel-eyebrow">Your routines</p>
            <h2 className="panel-title">{filteredHabits.length} {filteredHabits.length === 1 ? 'habit' : 'habits'}</h2>
          </div>
          <span className="manage-list-caption">Progress for the current week</span>
        </div>

        <div className="manage-filters">
          <label className="search-field manage-search">
            <Search size={16} />
            <span className="sr-only">Search habits by name, description, or category</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search habits" />
          </label>
          <label className="select-field">
            <SlidersHorizontal size={15} />
            <span className="sr-only">Filter habits by category</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="all">All categories</option>
              {categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label className="select-field">
            <span className="sr-only">Filter habits by status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All active and paused</option>
              <option value="active">Active</option>
              <option value="completed-today">Completed today</option>
              <option value="incomplete-today">Not completed today</option>
              <option value="paused">Paused</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <label className="select-field">
            <span className="sr-only">Sort habits</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORT_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {hasFilters && (
            <button type="button" className="clear-filters-button" onClick={clearFilters}>
              <X size={14} />Reset filters
            </button>
          )}
        </div>

        <div className="manage-export">
          <div>
            <p className="manage-export-title">Your data stays on this device</p>
            <p className="manage-export-description">JSON includes habit details, notes, schedules, and completion history. CSV includes a compact summary.</p>
          </div>
          <div className="manage-export-actions">
            <button type="button" className="secondary-button" onClick={() => { exportHabitsJson(habits); setToast('JSON export downloaded') }}>
              <Download size={14} />Export JSON
            </button>
            <button type="button" className="secondary-button" onClick={() => { exportHabitsCsv(habits); setToast('CSV export downloaded') }}>
              <Download size={14} />Export CSV
            </button>
          </div>
        </div>

        {filteredHabits.length ? (
          <div className="manage-habit-list">
            {filteredHabits.map((habit) => {
              const category = getHabitCategory(habit.category)
              const CategoryIcon = category.icon
              const metrics = getHabitMetrics(habit)
              const weekly = getOccurrenceSummary([habit], currentWeek.start, currentWeek.end)
              const measurement = habit.measurement?.type && habit.measurement.type !== 'completion'
                ? category.measurements.find((option) => option.id === habit.measurement.type)
                : null
              const statusLabel = habit.isArchived ? 'Archived' : habit.status

              return (
                <article className={`manage-habit-card ${habit.isArchived ? 'manage-habit-card-archived' : ''}`} key={habit.id}>
                  <div className="manage-category-icon"><CategoryIcon size={18} /></div>
                  <div className="manage-habit-content">
                    <div className="manage-habit-title-row">
                      <h3>{habit.title}</h3>
                      <span className={`status-pill status-${statusLabel.toLowerCase()}`}>{statusLabel}</span>
                    </div>
                    <p className="manage-habit-description">{habit.description || 'No description added.'}</p>
                    <div className="manage-habit-meta">
                      <span>{habit.category}</span>
                      <i />
                      <span>{formatSchedule(habit.schedule)} · {getFrequency(habit)} / week</span>
                      <i />
                      <span className="manage-created"><CalendarDays size={13} />Created {formatDateKey(habit.createdAt)}</span>
                    </div>
                    <div className="manage-progress">
                      <div className="manage-progress-label">
                        <span>{weekly.completed} of {weekly.scheduled} scheduled this week · {weekly.rate}%</span>
                        <span>Streak {metrics.currentStreak} · Best {metrics.bestStreak}</span>
                      </div>
                      <div className="manage-progress-track" role="progressbar" aria-valuenow={weekly.rate} aria-valuemin={0} aria-valuemax={100} aria-label={`${habit.title} current week completion rate`}>
                        <span style={{ width: `${weekly.rate}%` }} />
                      </div>
                      {measurement && (
                        <p className="manage-measurement">{measurement.label}{habit.measurement.target ? ` · ${habit.measurement.target} ${measurement.unit}` : ''}</p>
                      )}
                      {habit.notes && <p className="manage-notes-preview">{habit.notes}</p>}
                    </div>
                  </div>
                  <div className="manage-habit-actions" aria-label={`${habit.title} actions`}>
                    <button type="button" className="manage-action-button" onClick={(event) => openEdit(habit, event)} aria-label={`Edit ${habit.title}`}>
                      <Pencil size={15} /><span>Edit</span>
                    </button>
                    {habit.status === 'paused' ? (
                      <button type="button" className="manage-action-button" onClick={() => { updateHabitState(habit.id, 'resume'); setToast(`${habit.title} resumed`) }} aria-label={`Resume ${habit.title}`}>
                        <Play size={15} /><span>Resume</span>
                      </button>
                    ) : !habit.isArchived && (
                      <button type="button" className="manage-action-button" onClick={() => { updateHabitState(habit.id, 'pause'); setToast(`${habit.title} paused`) }} aria-label={`Pause ${habit.title}`}>
                        <Pause size={15} /><span>Pause</span>
                      </button>
                    )}
                    {habit.isArchived ? (
                      <button type="button" className="manage-action-button" onClick={() => { updateHabitState(habit.id, 'restore'); setToast(`${habit.title} restored`) }} aria-label={`Restore ${habit.title}`}>
                        <ArchiveRestore size={15} /><span>Restore</span>
                      </button>
                    ) : (
                      <button type="button" className="manage-action-button" onClick={() => { updateHabitState(habit.id, 'archive'); setToast(`${habit.title} archived`) }} aria-label={`Archive ${habit.title}`}>
                        <Archive size={15} /><span>Archive</span>
                      </button>
                    )}
                    <button type="button" className="manage-action-button manage-delete-action" onClick={(event) => requestDelete(habit, event)} aria-label={`Delete ${habit.title}`}>
                      <Trash2 size={15} /><span>Delete</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="manage-empty-state">
            <span className="manage-empty-icon">{hasFilters ? <Search size={20} /> : <CheckCircle2 size={20} />}</span>
            <h3>{habits.length ? 'No matching habits' : 'Your habit list is ready'}</h3>
            <p>{habits.length ? 'Try another search or reset your filters.' : 'Create a routine to start tracking your consistency.'}</p>
            {hasFilters
              ? <button type="button" className="secondary-button mt-4" onClick={clearFilters}>Reset filters</button>
              : <button type="button" className="primary-button mt-4" onClick={openCreate}><Plus size={15} />Create Habit</button>}
          </div>
        )}
      </section>

      {formModal && (
        <HabitFormModal
          key={formModal.habit?.id || 'new-habit'}
          habit={formModal.habit}
          onSave={(data) => {
            if (formModal.mode === 'edit') {
              updateHabit(formModal.habit.id, data)
              setToast('Habit updated')
            } else {
              createHabit(data)
              setToast('Habit created')
            }
          }}
          onClose={() => setFormModal(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete this habit?"
          description="Permanent deletion removes the habit and its completion history from this browser. You can undo this for a short time after confirming."
          itemName={deleteTarget.title}
          confirmLabel="Delete Habit"
          onConfirm={() => {
            deleteHabit(deleteTarget.id)
            queueUndo(deleteTarget)
            setToast('Habit deleted')
          }}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}

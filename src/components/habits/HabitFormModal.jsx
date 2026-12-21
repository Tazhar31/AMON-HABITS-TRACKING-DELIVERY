import { useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import { formatFrequency, getDefaultSchedule, getFrequency, getHabitCategory, HABIT_CATEGORIES } from '../../data/habitCategories'
import { useDialogBehavior } from '../../hooks/useDialogBehavior'
import { WEEKDAY_LABELS, formatSchedule } from '../../utils/habitAnalytics'

function getInitialValues(habit) {
  if (!habit) {
    const schedule = getDefaultSchedule(3)
    return {
      title: '',
      description: '',
      category: 'physical',
      schedule,
      frequency: schedule.length,
      measurementType: 'completion',
      measurementTarget: '',
      notes: '',
    }
  }
  const category = getHabitCategory(habit.category)
  const measurementType = category.measurements.some((option) => option.id === habit.measurement?.type)
    ? habit.measurement.type
    : 'completion'

  return {
    title: habit.title || '',
    description: habit.description || '',
    category: category.id,
    schedule: Array.isArray(habit.schedule) ? habit.schedule : getDefaultSchedule(getFrequency(habit)),
    frequency: getFrequency(habit),
    measurementType,
    measurementTarget: habit.measurement?.target ? String(habit.measurement.target) : '',
    notes: habit.notes || '',
  }
}

export default function HabitFormModal({ habit, onSave, onClose }) {
  const titleRef = useRef(null)
  const { closing, close, dialogRef } = useDialogBehavior(onClose, titleRef)
  const [form, setForm] = useState(() => getInitialValues(habit))
  const [errors, setErrors] = useState({})
  const category = HABIT_CATEGORIES.find((item) => item.id === form.category) || HABIT_CATEGORIES[0]
  const MeasurementIcon = category.icon
  const selectedMeasurement = category.measurements.find((item) => item.id === form.measurementType)

  const toggleScheduleDay = (day) => {
    setForm((current) => {
      const schedule = current.schedule.includes(day)
        ? current.schedule.filter((selected) => selected !== day)
        : [...current.schedule, day]
      return { ...current, schedule, frequency: schedule.length }
    })
    if (errors.schedule) setErrors({ ...errors, schedule: '' })
  }

  const setSchedule = (schedule) => {
    setForm((current) => ({ ...current, schedule, frequency: schedule.length }))
    setErrors({ ...errors, schedule: '' })
  }

  const changeCategory = (categoryId) => {
    const nextCategory = HABIT_CATEGORIES.find((item) => item.id === categoryId)
    if (!nextCategory) return
    const keepsMeasurement = nextCategory.measurements.some((item) => item.id === form.measurementType)
    setForm((current) => ({
      ...current,
      category: categoryId,
      measurementType: keepsMeasurement ? current.measurementType : 'completion',
      measurementTarget: keepsMeasurement ? current.measurementTarget : '',
    }))
  }

  const submit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    const title = form.title.trim()
    const target = form.measurementTarget.trim()
    const targetNumber = Number(target)

    if (!title) nextErrors.title = 'Enter a habit name.'
    if (!form.schedule.length || form.schedule.length > 7) {
      nextErrors.schedule = 'Choose at least one day for this habit.'
    }
    if (target && (!Number.isFinite(targetNumber) || targetNumber <= 0)) {
      nextErrors.measurementTarget = 'Enter a number greater than zero, or leave this optional field blank.'
    }
    if (!selectedMeasurement) nextErrors.measurementType = 'Choose a measurement available for this category.'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    const originalCategory = habit ? getHabitCategory(habit.category) : null
    const categoryLabel = originalCategory?.id === category.id ? habit.category : category.label
    onSave({
      title,
      description: form.description.trim(),
      category: categoryLabel,
      schedule: [...form.schedule].sort((a, b) => a - b),
      frequency: form.schedule.length,
      targetFrequency: formatFrequency(form.schedule.length),
      measurement: form.measurementType === 'completion'
        ? null
        : {
          type: form.measurementType,
          target: target ? targetNumber : null,
        },
      notes: form.notes.trim(),
      status: habit?.status || 'active',
    })
    close()
  }

  return (
    <div
      className={`modal-backdrop ${closing ? 'modal-closing' : ''}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <section
        ref={dialogRef}
        className={`modal habit-form-modal ${closing ? 'modal-panel-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="habit-form-title"
        tabIndex={-1}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="panel-eyebrow">{habit ? 'Refine your routine' : 'Build a routine'}</p>
            <h2 className="mt-1 text-xl font-semibold" id="habit-form-title">{habit ? 'Edit habit' : 'Create a habit'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={close} aria-label="Close habit form"><X size={18} /></button>
        </div>

        <form onSubmit={submit} noValidate>
          <section className="habit-form-section">
            <div className="form-section-heading"><span className="form-step">01</span><div><h3>Basic information</h3><p>Give your habit a clear name and context.</p></div></div>
            <label className="form-label" htmlFor="habit-title">Habit name</label>
            <input
              ref={titleRef}
              id="habit-title"
              className="form-input"
              maxLength={80}
              value={form.title}
              onChange={(event) => {
                setForm({ ...form, title: event.target.value })
                if (errors.title) setErrors({ ...errors, title: '' })
              }}
              placeholder="e.g. Morning run"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'habit-title-error' : undefined}
            />
            {errors.title && <p className="form-error" id="habit-title-error" role="alert">{errors.title}</p>}

            <label className="form-label mt-4" htmlFor="habit-description">Description <span className="optional-label">Optional</span></label>
            <textarea
              id="habit-description"
              className="form-input min-h-20 resize-y"
              maxLength={240}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="What does this routine mean to you?"
            />

            <div className="mt-5">
              <p className="form-label mb-2" id="habit-category-label">Category</p>
              <div className="category-grid" role="group" aria-labelledby="habit-category-label">
                {HABIT_CATEGORIES.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    className={`category-option ${form.category === id ? 'category-option-selected' : ''}`}
                    onClick={() => changeCategory(id)}
                    aria-pressed={form.category === id}
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              <p className="category-description"><MeasurementIcon size={14} />{category.description}</p>
            </div>
          </section>

          <section className="habit-form-section">
            <div className="form-section-heading"><span className="form-step">02</span><div><h3>Target configuration</h3><p>Set a rhythm that fits your week. You can adjust it later.</p></div></div>
            <fieldset className="frequency-fieldset">
              <legend className="form-label">Weekly schedule</legend>
              <div className="schedule-options" role="group" aria-label="Choose scheduled weekdays">
                {WEEKDAY_LABELS.map(({ value, label, fullLabel }) => (
                  <button
                    key={value}
                    type="button"
                    className={`schedule-option ${form.schedule.includes(value) ? 'schedule-option-selected' : ''}`}
                    aria-pressed={form.schedule.includes(value)}
                    aria-label={`${fullLabel}${form.schedule.includes(value) ? ', scheduled' : ', not scheduled'}`}
                    onClick={() => toggleScheduleDay(value)}
                  >
                    <span className="schedule-short-label">{label}</span>
                    <span className="schedule-full-label">{fullLabel}</span>
                  </button>
                ))}
              </div>
              <div className="schedule-actions">
                <p className="field-hint">{formatFrequency(form.schedule.length)} · {formatSchedule(form.schedule)}</p>
                <div>
                  <button type="button" className="text-button" onClick={() => setSchedule([0, 1, 2, 3, 4, 5, 6])}>Select all</button>
                  <button type="button" className="text-button" onClick={() => setSchedule([])}>Clear</button>
                </div>
              </div>
              {errors.schedule && <p className="form-error" role="alert">{errors.schedule}</p>}
            </fieldset>

            <fieldset className="measurement-fieldset">
              <legend className="form-label">Track progress <span className="optional-label">Optional</span></legend>
              <div className="measurement-options" role="group" aria-label="Measurement type">
                {category.measurements.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`measurement-option ${form.measurementType === option.id ? 'measurement-option-selected' : ''}`}
                    aria-pressed={form.measurementType === option.id}
                    onClick={() => {
                      setForm({
                        ...form,
                        measurementType: option.id,
                        measurementTarget: option.id === form.measurementType ? form.measurementTarget : '',
                      })
                      setErrors({ ...errors, measurementTarget: '', measurementType: '' })
                    }}
                  >
                    {form.measurementType === option.id && <Check size={14} />}
                    {option.label}
                  </button>
                ))}
              </div>
              {errors.measurementType && <p className="form-error" role="alert">{errors.measurementType}</p>}
              {form.measurementType !== 'completion' && selectedMeasurement && (
                <label className="form-label measurement-target-label" htmlFor="measurement-target">
                  Target <span className="optional-label">Optional</span>
                  <span className="measurement-target-control">
                    <input
                      id="measurement-target"
                      className="form-input"
                      type="number"
                      min="0.01"
                      step="any"
                      value={form.measurementTarget}
                      onChange={(event) => {
                        setForm({ ...form, measurementTarget: event.target.value })
                        if (errors.measurementTarget) setErrors({ ...errors, measurementTarget: '' })
                      }}
                      placeholder="No target"
                      aria-invalid={Boolean(errors.measurementTarget)}
                      aria-describedby={errors.measurementTarget ? 'measurement-target-error' : undefined}
                    />
                    <span className="measurement-unit">{selectedMeasurement.unit}</span>
                  </span>
                  {errors.measurementTarget && <span className="form-error" id="measurement-target-error" role="alert">{errors.measurementTarget}</span>}
                </label>
              )}
            </fieldset>

            <label className="form-label mt-5" htmlFor="habit-notes">Personal notes <span className="optional-label">Optional</span></label>
            <textarea
              id="habit-notes"
              className="form-input min-h-20 resize-y"
              maxLength={2000}
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              placeholder="Add a reflection or a note for later."
            />
            <p className="field-hint text-right">{form.notes.length}/2000</p>
          </section>

          <aside className="habit-review" aria-label="Habit summary">
            <div className="habit-review-icon"><MeasurementIcon size={16} /></div>
            <div className="min-w-0">
              <p className="habit-review-title">{form.title.trim() || 'Your new habit'}</p>
              <p className="habit-review-detail">{category.label} · {formatFrequency(form.schedule.length)} · {formatSchedule(form.schedule)}{form.measurementType !== 'completion' ? ` · ${form.measurementTarget || 'Optional'} ${selectedMeasurement?.unit || ''}` : ''}</p>
            </div>
            <span className="status-pill status-active">{habit?.isArchived ? 'Archived' : habit?.status || 'Active'}</span>
          </aside>

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="secondary-button" onClick={close} disabled={closing}>Cancel</button>
            <button type="submit" className="primary-button" disabled={closing}>{habit ? 'Save changes' : 'Create habit'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

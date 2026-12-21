import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import AppShell from './components/layout/AppShell'
import ProfileSetup from './components/common/ProfileSetup'
import Dashboard from './pages/Dashboard'
import Explore from './pages/Explore'
import HabitDetail from './pages/HabitDetail'
import Manage from './pages/Manage'
import About from './pages/About'
import NotFound from './pages/NotFound'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTheme } from './hooks/useTheme'
import { useToday } from './hooks/useToday'
import { initialHabits } from './data/initialHabits'
import { isScheduledOnDate } from './utils/habitUtils'
import { normalizeHabit } from './data/habitCategories'
import { exportRecoverySnapshot } from './utils/exportHabits'

function AppRoutes() {
  const [storedHabits, setStoredHabits, habitRecoverySnapshot] = useLocalStorage('amon-habits', initialHabits)
  const [storedProfile, setStoredProfile] = useLocalStorage('amon_tracking_profile', null)
  const [storedFocus, setStoredFocus] = useLocalStorage('amon_tracking_daily_focus', null)
  const [onboardingComplete, setOnboardingComplete] = useLocalStorage(
    'amon_tracking_onboarding_complete',
    Boolean(
      storedProfile &&
      typeof storedProfile === 'object' &&
      typeof storedProfile.displayName === 'string' &&
      storedProfile.displayName.trim()
    )
  )
  const [onboardingForced, setOnboardingForced] = useState(false)
  const [recoveryNoticeDismissed, setRecoveryNoticeDismissed] = useState(false)
  const onboardingTriggerRef = useRef(null)
  const onboardingWasOpenRef = useRef(false)
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { today } = useToday()
  const habits = useMemo(() => {
    const source = Array.isArray(storedHabits) ? storedHabits : []
    return source.map(normalizeHabit).filter(Boolean)
  }, [storedHabits])
  const needsHabitMigration = useMemo(() => {
    if (!Array.isArray(storedHabits) || storedHabits.length !== habits.length) return true
    return habits.some((habit, index) => {
      const oldHabit = storedHabits[index]
      return !oldHabit ||
        oldHabit.id !== habit.id ||
        oldHabit.createdAt !== habit.createdAt ||
        oldHabit.category !== habit.category ||
        oldHabit.frequency !== habit.frequency ||
        oldHabit.targetFrequency !== habit.targetFrequency ||
        oldHabit.updatedAt !== habit.updatedAt ||
        oldHabit.status !== habit.status ||
        oldHabit.isArchived !== habit.isArchived ||
        oldHabit.archivedAt !== habit.archivedAt ||
        JSON.stringify(oldHabit.archivePeriods || []) !== JSON.stringify(habit.archivePeriods) ||
        oldHabit.notes !== habit.notes ||
        JSON.stringify(oldHabit.schedule || []) !== JSON.stringify(habit.schedule) ||
        JSON.stringify(oldHabit.pausePeriods || []) !== JSON.stringify(habit.pausePeriods) ||
        oldHabit.title !== habit.title ||
        oldHabit.description !== habit.description ||
        oldHabit.records !== habit.records ||
        oldHabit.measurement?.type !== habit.measurement?.type ||
        oldHabit.measurement?.target !== habit.measurement?.target
    })
  }, [storedHabits, habits])

  useEffect(() => {
    if (needsHabitMigration) setStoredHabits(habits)
  }, [habits, needsHabitMigration, setStoredHabits])

  const profile = storedProfile &&
    typeof storedProfile === 'object' &&
    typeof storedProfile.displayName === 'string' &&
    storedProfile.displayName.trim()
    ? { displayName: storedProfile.displayName.trim() }
    : null

  const updateHabits = (update) => {
    setStoredHabits((current) => {
      const source = Array.isArray(current) ? current.map(normalizeHabit).filter(Boolean) : habits
      return update(source)
    })
  }

  const toggleHabit = (id) => {
    updateHabits((current) => current.map((habit) => {
      if (habit.id !== id || !isScheduledOnDate(habit, today)) return habit
      const records = { ...(habit.records || {}) }
      if (records[today]) delete records[today]
      else records[today] = true
      return { ...habit, records, updatedAt: today }
    }))
  }

  const createHabit = (data) => {
    const slug = data.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const dateKey = today
    updateHabits((current) => [...current, {
      ...data,
      id: `${slug || 'habit'}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      frequency: data.schedule?.length || data.frequency,
      createdAt: dateKey,
      updatedAt: dateKey,
      records: {},
      pausePeriods: [],
      isArchived: false,
      archivedAt: null,
      archivePeriods: [],
    }])
  }

  const updateHabit = (id, data) => {
    updateHabits((current) => current.map((habit) => habit.id === id
      ? {
        ...habit,
        ...data,
        id: habit.id,
        frequency: data.schedule?.length || data.frequency,
        createdAt: habit.createdAt,
        records: habit.records,
        notes: data.notes ?? habit.notes,
        pausePeriods: habit.pausePeriods,
        isArchived: habit.isArchived,
        archivedAt: habit.archivedAt,
        archivePeriods: habit.archivePeriods,
        updatedAt: today,
      }
      : habit))
  }

  const deleteHabit = (id) => {
    updateHabits((current) => current.filter((habit) => habit.id !== id))
  }

  const restoreHabit = (habit) => {
    updateHabits((current) => current.some((item) => item.id === habit.id)
      ? current
      : [...current, normalizeHabit(habit)])
  }

  const updateHabitState = (id, action) => {
    updateHabits((current) => current.map((habit) => {
      if (habit.id !== id) return habit
      if (action === 'pause' && habit.status !== 'paused' && !habit.isArchived) {
        return {
          ...habit,
          status: 'paused',
          pausePeriods: [...habit.pausePeriods, { start: today, end: null }],
          updatedAt: today,
        }
      }
      if (action === 'resume' && habit.status === 'paused') {
        const pausePeriods = [...habit.pausePeriods]
        const openIndex = pausePeriods.findIndex((period) => !period.end)
        if (openIndex >= 0) {
          if (pausePeriods[openIndex].start === today) pausePeriods.splice(openIndex, 1)
          else pausePeriods[openIndex] = { ...pausePeriods[openIndex], end: today }
        }
        return { ...habit, status: 'active', pausePeriods, updatedAt: today }
      }
      if (action === 'archive' && !habit.isArchived) {
        return {
          ...habit,
          isArchived: true,
          archivedAt: today,
          archivePeriods: [...habit.archivePeriods, { start: today, end: null }],
          updatedAt: today,
        }
      }
      if (action === 'restore' && habit.isArchived) {
        const archivePeriods = [...habit.archivePeriods]
        const openIndex = archivePeriods.findIndex((period) => !period.end)
        if (openIndex >= 0) {
          if (archivePeriods[openIndex].start === today) archivePeriods.splice(openIndex, 1)
          else archivePeriods[openIndex] = { ...archivePeriods[openIndex], end: today }
        }
        return { ...habit, isArchived: false, archivedAt: null, archivePeriods, updatedAt: today }
      }
      return habit
    }))
  }

  const dailyFocusId = storedFocus?.date === today &&
    habits.some((habit) => habit.id === storedFocus.id && habit.status === 'active' && !habit.isArchived)
    ? storedFocus.id
    : ''
  const setDailyFocus = (id) => setStoredFocus(id ? { id, date: today } : null)
  const focusIsInvalid = storedFocus && (
    storedFocus.date !== today ||
    !habits.some((habit) => habit.id === storedFocus.id && habit.status === 'active' && !habit.isArchived)
  )

  useEffect(() => {
    if (focusIsInvalid) setStoredFocus(null)
  }, [focusIsInvalid, setStoredFocus])

  const onboardingOpen = Boolean(profile) && (!onboardingComplete || onboardingForced)
  useEffect(() => {
    if (onboardingWasOpenRef.current && !onboardingOpen && onboardingTriggerRef.current?.isConnected) {
      onboardingTriggerRef.current.focus()
      onboardingTriggerRef.current = null
    }
    onboardingWasOpenRef.current = onboardingOpen
  }, [onboardingOpen])

  const openOnboarding = () => {
    onboardingTriggerRef.current = document.activeElement
    setOnboardingForced(true)
  }
  const closeOnboarding = () => {
    setOnboardingComplete(true)
    setOnboardingForced(false)
  }
  const saveProfile = (displayName) => setStoredProfile({ displayName: displayName.trim() })
  const context = {
    habits,
    toggleHabit,
    createHabit,
    updateHabit,
    deleteHabit,
    restoreHabit,
    updateHabitState,
    profile,
    saveProfile,
    theme,
    toggleTheme,
    dailyFocusId,
    setDailyFocus,
    onboardingOpen,
    openOnboarding,
    closeOnboarding,
    habitRecoveryAvailable: habitRecoverySnapshot !== null && !recoveryNoticeDismissed,
    downloadHabitRecovery: () => exportRecoverySnapshot('habits', habitRecoverySnapshot),
    dismissHabitRecoveryNotice: () => setRecoveryNoticeDismissed(true),
  }

  if (!profile) {
    return (
      <ProfileSetup
        onSave={(displayName) => {
          saveProfile(displayName)
          navigate('/', { replace: true })
        }}
      />
    )
  }

  return (
    <Routes>
      <Route element={<AppShell context={context} />}>
        <Route index element={<Dashboard />} />
        <Route path="explore" element={<Explore />} />
        <Route path="explore/:id" element={<HabitDetail />} />
        <Route path="manage" element={<Manage />} />
        <Route path="about" element={<About />} />
        <Route path="404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

import { useCallback, useEffect, useState } from 'react'

function isCompatibleValue(value, initialValue) {
  if (Array.isArray(initialValue)) return Array.isArray(value)
  if (typeof initialValue === 'boolean') return typeof value === 'boolean'
  if (initialValue === null) return value === null || (typeof value === 'object' && !Array.isArray(value))
  return typeof value === typeof initialValue
}

export function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      if (stored === null) return { value: initialValue, recoverySnapshot: null }
      try {
        const parsed = JSON.parse(stored)
        if (isCompatibleValue(parsed, initialValue)) return { value: parsed, recoverySnapshot: null }
      } catch {
        return { value: Array.isArray(initialValue) ? [] : initialValue, recoverySnapshot: stored }
      }
      return { value: Array.isArray(initialValue) ? [] : initialValue, recoverySnapshot: stored }
    } catch (error) {
      console.error(`Unable to read local data for "${key}".`, error)
      return { value: Array.isArray(initialValue) ? [] : initialValue, recoverySnapshot: null }
    }
  })
  const setValue = useCallback((nextValue) => {
    setState((current) => ({
      ...current,
      value: typeof nextValue === 'function' ? nextValue(current.value) : nextValue,
    }))
  }, [])

  useEffect(() => {
    try {
      if (state.recoverySnapshot !== null) {
        const backupKey = `${key}-recovery-backup`
        if (window.localStorage.getItem(backupKey) === null) {
          window.localStorage.setItem(backupKey, JSON.stringify({
            capturedAt: new Date().toISOString(),
            raw: state.recoverySnapshot,
          }))
        }
      }
      window.localStorage.setItem(key, JSON.stringify(state.value))
    } catch (error) {
      console.error(`Unable to save local data for "${key}".`, error)
    }
  }, [key, state])

  return [state.value, setValue, state.recoverySnapshot]
}

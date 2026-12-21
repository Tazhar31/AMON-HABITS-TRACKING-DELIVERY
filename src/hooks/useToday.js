import { useEffect, useState } from 'react'
import { toDateKey } from '../utils/habitAnalytics'

export function useToday() {
  const [now, setNow] = useState(() => new Date())
  const today = toDateKey(now)

  useEffect(() => {
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5)
    const timer = window.setTimeout(() => setNow(new Date()), Math.max(1000, nextMidnight.getTime() - Date.now()))
    return () => window.clearTimeout(timer)
  }, [now])

  return { now, today }
}

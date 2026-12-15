import { useEffect, useState } from 'react'

/**
 * useState that reads its first value from localStorage and writes every
 * change back, so the data survives a reload. Falls back to the initial value
 * when storage is empty, blocked (private mode) or holds something unreadable.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (!raw) return initialValue
      return (JSON.parse(raw) as T) ?? initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or unavailable: the app keeps working for this session.
    }
  }, [key, value])

  return [value, setValue] as const
}

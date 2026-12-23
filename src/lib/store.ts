import { useCallback, useSyncExternalStore } from 'react'

/** Small on-device store. Falls back to memory when localStorage is blocked. */
const memory = new Map<string, unknown>()
const listeners = new Set<() => void>()
const PREFIX = 'interactup:'

function read<T>(key: string, fallback: T): T {
  if (!memory.has(key)) {
    let value: unknown = fallback
    try {
      const raw = localStorage.getItem(PREFIX + key)
      if (raw !== null) value = JSON.parse(raw)
    } catch {
      value = fallback
    }
    // A stored value of the wrong shape is ignored rather than crashing the page.
    const ok = Array.isArray(fallback) ? Array.isArray(value) : value !== null && typeof value === typeof fallback
    memory.set(key, ok ? value : fallback)
  }
  return memory.get(key) as T
}

export function write<T>(key: string, value: T) {
  memory.set(key, value)
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage blocked: the value still lasts for this visit */
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith(PREFIX)) return
    memory.delete(e.key.slice(PREFIX.length))
    listeners.forEach((l) => l())
  })
}

export function useStored<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, fallback))
  const set = useCallback(
    (next: T | ((prev: T) => T)) =>
      write(key, typeof next === 'function' ? (next as (prev: T) => T)(read(key, fallback)) : next),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )
  return [value, set] as const
}

export type Activity = { text: string; at: number }
const NO_ACTIVITY: Activity[] = []
export const useActivity = () => useStored<Activity[]>('activity', NO_ACTIVITY)[0]
export function logActivity(text: string) {
  const prev = read<Activity[]>('activity', NO_ACTIVITY)
  write('activity', [{ text, at: Date.now() }, ...prev.filter((a) => a.text !== text)].slice(0, 5))
}

export const EMPTY: string[] = []
export const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

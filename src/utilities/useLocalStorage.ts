'use client'
import { useCallback, useSyncExternalStore } from 'react'

/**
 * مقدار localStorage به‌صورت state واکنش‌گرا (با useSyncExternalStore):
 * در رندر سرور null است و بعد از hydrate مقدار واقعی را می‌گیرد، بدون setState در effect.
 * تغییر در تب‌های دیگر هم (رویداد storage) منعکس می‌شود.
 */
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

const notify = () => listeners.forEach((l) => l())

export const useLocalStorage = (key: string) => {
  const value = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key),
    () => null,
  )

  const setValue = useCallback(
    (next: string | null) => {
      if (next === null) window.localStorage.removeItem(key)
      else window.localStorage.setItem(key, next)
      notify()
    },
    [key],
  )

  return [value, setValue] as const
}

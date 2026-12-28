import { storageKey } from '@/site.config'

/** جستجوهای اخیر کاربر در مرورگر (حداکثر ۸ مورد). */
const KEY = storageKey('recent-searches')

export const getRecentSearches = (): string[] => {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export const addRecentSearch = (q: string) => {
  const next = [q, ...getRecentSearches().filter((x) => x !== q)].slice(0, 8)
  window.localStorage.setItem(KEY, JSON.stringify(next))
}

export const clearRecentSearches = () => window.localStorage.removeItem(KEY)

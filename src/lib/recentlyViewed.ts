import { storageKey } from '@/site.config'

/** تاریخچهٔ «بازدیدهای اخیر» در مرورگر (حداکثر ۱۲ محصول، جدیدترین اول). */
const KEY = storageKey('recent')
const MAX = 12

export const getRecentlyViewed = (): number[] => {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export const addRecentlyViewed = (id: number) => {
  const next = [id, ...getRecentlyViewed().filter((x) => x !== id)].slice(0, MAX)
  window.localStorage.setItem(KEY, JSON.stringify(next))
}

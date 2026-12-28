'use client'

import { useSyncExternalStore } from 'react'

const noop = () => () => undefined

/**
 * مقدار یک پارامتر آدرس، فقط در مرورگر (در HTML سرور null). صفحه‌های عمومی کش‌شده و برای همه یکی‌اند؛
 * searchParams سرور آن‌ها را از کش بیرون می‌برد و useSearchParams محتوا را از HTML اولیه حذف می‌کند.
 */
export const useUrlParam = (name: string) =>
  useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  )

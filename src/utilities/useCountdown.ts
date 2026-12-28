'use client'

import { toPersianDigits } from '@onyx/core/persian'
import { useEffect, useState } from 'react'

/** «۰۵» — عدد دورقمی با ارقام فارسی */
export const pad2 = (n: number) => toPersianDigits(String(n).padStart(2, '0'))

/** میلی‌ثانیه ← روز، ساعت، دقیقه، ثانیه */
export const splitDuration = (ms: number) => ({
  days: Math.floor(ms / 86_400_000),
  hours: Math.floor((ms % 86_400_000) / 3_600_000),
  minutes: Math.floor((ms % 3_600_000) / 60_000),
  seconds: Math.floor((ms % 60_000) / 1000),
})

/**
 * میلی‌ثانیهٔ باقی‌مانده تا `getEnd()`، هر ثانیه به‌روز. پیش از mount مقدار null است
 * (تا رندر سرور و مرورگر یکی بماند). `onEnd` یک بار با رسیدن به صفر صدا زده می‌شود.
 */
export const useCountdown = (getEnd: () => number, onEnd?: () => void) => {
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    let done = false
    const tick = () => {
      const ms = Math.max(0, getEnd() - Date.now())
      setLeft(ms)
      if (ms === 0 && !done) {
        done = true
        onEnd?.()
      }
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
    // getEnd/onEnd معمولاً تابع درجا هستند؛ فقط یک بار تنظیم می‌شود
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return left
}

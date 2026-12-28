'use client'

import React, { useEffect, useRef } from 'react'

/** فاصلهٔ ستون از زیر هدر چسبان دسکتاپ (هدر + منوی دسته‌ها ≈ ۱۲۰px) */
const TOP = 136
const BOTTOM_GAP = 24

/**
 * ستون چسبانی که می‌تواند از ارتفاع صفحه بلندتر باشد (ستون اطلاعات محصول در دسکتاپ):
 * با صفحه اسکرول می‌شود تا پایینش دیده شود و همان‌جا می‌چسبد؛ در اسکرول به بالا
 * دوباره تا زیر هدر پایین می‌آید. ستونِ کوتاه‌تر از صفحه همان sticky ساده است.
 */
export const StickyColumn = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const desktop = window.matchMedia('(min-width: 64rem)')
    let top: number | null = null
    let lastY = window.scrollY
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      const delta = y - lastY
      lastY = y
      if (!desktop.matches) {
        el.style.top = ''
        top = null
        return
      }
      const minTop = Math.min(TOP, window.innerHeight - el.offsetHeight - BOTTOM_GAP)
      const next = Math.min(TOP, Math.max(minTop, (top ?? TOP) - delta))
      if (next !== top) {
        top = next
        el.style.top = `${next}px`
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    desktop.addEventListener('change', schedule)
    const observer = new ResizeObserver(schedule)
    observer.observe(el)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      desktop.removeEventListener('change', schedule)
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className={className} ref={ref}>
      {children}
    </div>
  )
}

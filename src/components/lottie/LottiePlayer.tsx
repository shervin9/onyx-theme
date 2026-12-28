'use client'

import type { AnimationItem } from 'lottie-web'

import { cn } from '@/utilities/cn'
import React, { useEffect, useRef, useState } from 'react'

/**
 * پخش انیمیشن Lottie با کمترین هزینه:
 * - تا وقتی دیده نشده و مرورگر بیکار نشده، هیچ اسکریپتی بارگذاری نمی‌شود (فقط تصویر poster)؛
 * - پخش‌کنندهٔ سبک lottie_light (رندر SVG) با import پویا، یک‌بار برای کل سایت کش می‌شود؛
 * - بیرون از دید یا در اسلاید غیرفعال متوقف می‌شود؛ با «کاهش حرکت» اصلاً بارگذاری نمی‌شود.
 * فایل‌های json در public/lottie (از LottieFiles، مجوز Lottie Simple License).
 */
export const LottiePlayer = ({
  className,
  loop = true,
  poster,
  priority = false,
  src,
}: {
  className?: string
  /** poster در دید اولیه است (بنر اصلی): بدون lazy و با اولویت بالا */
  priority?: boolean
  loop?: boolean
  /** تصویر ثابت تا پیش از آماده شدن انیمیشن (و برای «کاهش حرکت») */
  poster?: string
  src: string
}) => {
  const box = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let anim: AnimationItem | undefined
    let cancelled = false
    let started = false
    let inView = false
    // اسلاید غیرفعال هیرو (data-active=false) هم شمرده می‌شود
    const slide = el.closest('[data-active]')
    const shouldPlay = () => inView && slide?.getAttribute('data-active') !== 'false'
    // تا اولین باری که واقعاً دیده شود (اسلاید فعال و در دید) چیزی بارگذاری نمی‌شود
    const sync = () => {
      if (!shouldPlay()) return anim?.pause()
      if (!started) {
        started = true
        start()
      }
      anim?.play()
    }

    const start = () => {
      const run = async () => {
        const [{ default: lottie }, data] = await Promise.all([
          import('lottie-web/build/player/lottie_light'),
          fetch(src).then((r) => r.json()),
        ])
        if (cancelled) return
        anim = lottie.loadAnimation({
          animationData: data,
          autoplay: false,
          container: el,
          loop,
          renderer: 'svg',
          rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: true },
        })
        anim.addEventListener('DOMLoaded', () => {
          setReady(true)
          sync()
        })
      }
      if ('requestIdleCallback' in window) window.requestIdleCallback(() => void run(), { timeout: 3000 })
      else setTimeout(() => void run(), 1500)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        sync()
      },
      { rootMargin: '120px' },
    )
    io.observe(el)
    const mo = slide ? new MutationObserver(sync) : undefined
    if (slide) mo?.observe(slide, { attributeFilter: ['data-active'] })

    return () => {
      cancelled = true
      io.disconnect()
      mo?.disconnect()
      anim?.destroy()
    }
  }, [loop, src])

  return (
    <div aria-hidden className={cn('relative', className)}>
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element -- poster کوچک و از پیش بهینه‌شده
        <img
          alt=""
          className={cn('absolute inset-0 size-full object-contain transition-opacity duration-300', ready && 'opacity-0')}
          decoding="async"
          fetchPriority={priority ? 'high' : 'low'}
          height={360}
          loading={priority ? 'eager' : 'lazy'}
          src={poster}
          width={360}
        />
      )}
      <div className={cn('absolute inset-0 transition-opacity duration-300', !ready && 'opacity-0')} ref={box} />
    </div>
  )
}

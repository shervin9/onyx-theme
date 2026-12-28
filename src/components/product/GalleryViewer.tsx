'use client'

import type { Media as MediaType } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { Media } from '@/components/Media'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import React, { useCallback, useEffect, useRef, useState } from 'react'

/** اندیس اسلاید فعلی یک ریل افقی scroll-snap (در RTL مقدار scrollLeft منفی است). */
export const slideIndex = (el: HTMLElement) =>
  Math.round(Math.abs(el.scrollLeft) / Math.max(1, el.clientWidth))

/**
 * نمایش تمام‌صفحهٔ تصاویر روی <dialog> بومی: فوکوس داخل پنجره می‌ماند و Esc می‌بندد.
 * ورق زدن با کشیدن انگشت (scroll-snap)، کلیدهای جهت، دکمه‌های قبلی/بعدی و تصاویر کوچک پایین.
 */
export const GalleryViewer = ({
  images,
  onClose,
  open,
  startIndex,
  title,
}: {
  images: MediaType[]
  onClose: () => void
  open: boolean
  startIndex: number
  title: string
}) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(startIndex)
  const count = images.length

  const goTo = useCallback(
    (i: number, smooth = true) => {
      const next = Math.max(0, Math.min(count - 1, i))
      const el = track.current?.children[next] as HTMLElement | undefined
      el?.scrollIntoView({
        behavior: smooth ? 'smooth' : 'instant',
        block: 'nearest',
        inline: 'start',
      })
      setIndex(next)
    },
    [count],
  )

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      el.showModal()
      document.documentElement.style.overflow = 'hidden'
      requestAnimationFrame(() => goTo(startIndex, false))
    } else if (!open && el.open) {
      el.close()
    }
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [goTo, open, startIndex])

  const onKeyDown = (e: React.KeyboardEvent) => {
    // در RTL «بعدی» سمت چپ است
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(index + 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(index - 1)
    }
  }

  const navBtn =
    'absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-card text-foreground shadow-lg ring-1 ring-border transition-opacity hover:bg-accent disabled:pointer-events-none disabled:opacity-0 sm:grid'

  return (
    <dialog
      aria-label={`تصاویر ${title}`}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-card p-0 text-foreground backdrop:bg-black/60"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={onClose}
      onKeyDown={onKeyDown}
      ref={dialog}
    >
      {open && (
        <div className="flex h-full flex-col">
          <div className="shrink-0 border-b">
            <div className="container flex h-14 items-center justify-between gap-3 lg:h-16">
              <span
                aria-live="polite"
                className="rounded-full bg-muted px-3 py-1 text-sm font-bold tabular-nums"
              >
                {toPersianDigits(index + 1)} / {toPersianDigits(count)}
              </span>
              <p className="min-w-0 flex-1 truncate text-center text-sm text-muted-foreground">
                {title}
              </p>
              <button
                aria-label="بستن"
                autoFocus
                className="-me-2 grid size-11 place-items-center rounded-xl hover:bg-accent"
                onClick={onClose}
                type="button"
              >
                <Icon name="close" size={24} />
              </button>
            </div>
          </div>

          <div className="relative min-h-0 flex-1">
            <ul
              className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
              onScroll={(e) => setIndex(slideIndex(e.currentTarget))}
              ref={track}
            >
              {images.map((image, i) => (
                <li
                  aria-label={`تصویر ${toPersianDigits(i + 1)} از ${toPersianDigits(count)}`}
                  className="relative h-full w-full shrink-0 snap-center snap-always"
                  key={`${image.id}-${i}`}
                >
                  <Media
                    fill
                    imgClassName="object-contain p-2 sm:p-8"
                    priority={i === startIndex}
                    resource={image}
                    size="100vw"
                  />
                </li>
              ))}
            </ul>
            {count > 1 && (
              <>
                <button
                  aria-label="تصویر قبلی"
                  className={cn(navBtn, 'start-4')}
                  disabled={index === 0}
                  onClick={() => goTo(index - 1)}
                  type="button"
                >
                  <Icon name="chevron-right" size={24} />
                </button>
                <button
                  aria-label="تصویر بعدی"
                  className={cn(navBtn, 'end-4')}
                  disabled={index === count - 1}
                  onClick={() => goTo(index + 1)}
                  type="button"
                >
                  <Icon name="chevron-left" size={24} />
                </button>
              </>
            )}
          </div>

          {count > 1 && (
            <ul className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto border-t [&>li:first-child]:ms-auto [&>li:last-child]:me-auto px-4 py-3 pb-safe">
              {images.map((image, i) => (
                <li className="shrink-0" key={`${image.id}-thumb-${i}`}>
                  <button
                    aria-current={i === index || undefined}
                    aria-label={`نمایش تصویر ${toPersianDigits(i + 1)}`}
                    className={cn(
                      'packshot block size-14 rounded-xl ring-2 transition sm:size-16',
                      i === index ? 'ring-brand' : 'ring-transparent opacity-60 hover:opacity-100',
                    )}
                    onClick={() => goTo(i)}
                    type="button"
                  >
                    <Media fill resource={image} size="64px" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </dialog>
  )
}

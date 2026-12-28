'use client'

import type { Media as MediaType } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { Media } from '@/components/Media'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { ProductPlaceholder } from '@/components/ProductPlaceholder'
import React, { useRef, useState } from 'react'

import { GalleryViewer, slideIndex } from './GalleryViewer'

/** تعداد تصاویری که شبکهٔ دسکتاپ قبل از «نمایش تصاویر بیشتر» نشان می‌دهد */
const DESKTOP_INITIAL = 6

const Placeholder = ({ className }: { className?: string }) => (
  <div className={cn('relative aspect-square overflow-hidden', className)}>
    <ProductPlaceholder size="lg" />
  </div>
)

/**
 * گالری محصول (الگوی ایران‌اسپورتر):
 * موبایل — تصویر مربعی تمام‌عرض با ورق زدن افقی و نقطه‌ها؛
 * دسکتاپ — شبکهٔ دوستونهٔ تصاویر مربعی و دکمهٔ «نمایش تصاویر بیشتر».
 * لمس/کلیک روی هر تصویر نمایش تمام‌صفحه را از همان تصویر باز می‌کند.
 */
export const ProductGallery = ({
  images,
  outOfStock,
  title,
  view,
}: {
  images: MediaType[]
  outOfStock?: boolean
  title: string
  view: 'mobile' | 'desktop'
}) => {
  const [viewer, setViewer] = useState<number | null>(null)
  const [current, setCurrent] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const track = useRef<HTMLUListElement>(null)

  const viewerEl = images.length ? (
    <GalleryViewer
      images={images}
      onClose={() => setViewer(null)}
      open={viewer !== null}
      startIndex={viewer ?? 0}
      title={title}
    />
  ) : null

  const dim = outOfStock && 'opacity-60 grayscale'

  if (view === 'mobile') {
    if (!images.length) return <Placeholder />
    const goTo = (i: number) => {
      const el = track.current?.children[i] as HTMLElement | undefined
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' })
    }
    return (
      <div className="relative bg-card">
        <ul
          aria-label={`تصاویر ${title}`}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          onScroll={(e) => setCurrent(slideIndex(e.currentTarget))}
          ref={track}
        >
          {images.map((image, i) => (
            <li className="w-full shrink-0 snap-center snap-always" key={`${image.id}-${i}`}>
              <button
                aria-label={`بزرگ‌نمایی تصویر ${toPersianDigits(i + 1)}`}
                className="packshot block aspect-square w-full"
                onClick={() => setViewer(i)}
                type="button"
              >
                <Media
                  className="absolute inset-0"
                  fill
                  imgClassName={dim || undefined}
                  priority={i === 0}
                  resource={image}
                  size="100vw"
                />
              </button>
            </li>
          ))}
        </ul>

        {images.length > 1 && (
          <>
            <span className="pointer-events-none absolute end-3 top-3 rounded-full bg-black/45 px-2.5 py-0.5 text-xs font-bold tabular-nums text-white backdrop-blur">
              {toPersianDigits(current + 1)} / {toPersianDigits(images.length)}
            </span>
            {images.length <= 8 && (
              <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                {images.map((_, i) => (
                  <button
                    aria-label={`تصویر ${toPersianDigits(i + 1)}`}
                    className="grid h-6 place-items-center px-0.5"
                    key={i}
                    onClick={() => goTo(i)}
                    type="button"
                  >
                    <span
                      className={cn(
                        'block h-1.5 rounded-full transition-all',
                        i === current ? 'w-5 bg-brand' : 'w-1.5 bg-foreground/25',
                      )}
                    />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {viewerEl}
      </div>
    )
  }

  if (!images.length) return <Placeholder className="rounded-xl" />

  const single = images.length === 1
  const visible = showAll ? images : images.slice(0, DESKTOP_INITIAL)
  const hidden = images.length - DESKTOP_INITIAL

  return (
    <div className="relative">
      <ul className={cn('grid gap-3', single ? 'grid-cols-1' : 'grid-cols-2')}>
        {visible.map((image, i) => (
          <li key={`${image.id}-${i}`}>
            <button
              aria-label={`نمایش تمام‌صفحهٔ تصویر ${toPersianDigits(i + 1)}`}
              className={cn(
                'group packshot block w-full cursor-zoom-in rounded-xl ring-1 ring-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                single ? 'aspect-[5/4]' : 'aspect-square',
              )}
              onClick={() => setViewer(i)}
              type="button"
            >
              <Media
                className="absolute inset-0"
                fill
                imgClassName={dim || undefined}
                priority={i < 2}
                resource={image}
                size={
                  single ? '(max-width: 1424px) 60vw, 900px' : '(max-width: 1424px) 30vw, 450px'
                }
              />
            </button>
          </li>
        ))}
      </ul>

      {hidden > 0 && (
        <div className={cn('flex justify-center', showAll ? 'mt-4' : '-mt-6')}>
          <button
            aria-expanded={showAll}
            className="relative z-10 flex h-11 items-center gap-2 rounded-full bg-card px-5 text-sm font-bold ring-1 ring-border transition-colors hover:bg-accent"
            onClick={() => setShowAll((s) => !s)}
            type="button"
          >
            {showAll ? 'نمایش کمتر' : `نمایش تصاویر بیشتر (${toPersianDigits(hidden)})`}
            <Icon
              className={cn('transition-transform', showAll && 'rotate-180')}
              name="chevron-down"
              size={18}
            />
          </button>
        </div>
      )}
      {viewerEl}
    </div>
  )
}

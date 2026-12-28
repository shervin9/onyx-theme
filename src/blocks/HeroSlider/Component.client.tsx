'use client'

import type { HeroSliderBlock as Props } from '@/payload-types'

import { HeroArt } from '@/components/banners/HeroArt'
import { Icon } from '@/components/icons/Icon'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/cn'
import { toPersianDigits } from '@onyx/core/persian'
import Link from 'next/link'
import React, { useState } from 'react'

type Slide = NonNullable<Props['slides']>[number]

/** تیتر با کلمهٔ برجسته به رنگ تأکید */
const Title = ({ highlight, title }: { highlight?: string | null; title: string }) => {
  const at = highlight ? title.indexOf(highlight) : -1
  if (!highlight || at < 0) return <>{title}</>
  return (
    <>
      {title.slice(0, at)}
      <span className="text-deal">{highlight}</span>
      {title.slice(at + highlight.length)}
    </>
  )
}

/**
 * یک بنر: متن روی زمینهٔ یک‌دست برند و عکس کنار آن (موبایل: عکس بالا، متن پایین). متن هیچ‌وقت روی عکس
 * نمی‌افتد، پس با هر عکسی خواناست و لایهٔ تیره لازم ندارد.
 */
const HeroSlide = ({ active, first, slide }: { active: boolean; first: boolean; slide: Slide }) => {
  const image = slide.layout === 'photo' && typeof slide.image === 'object' ? slide.image : null
  const mobile = typeof slide.mobileImage === 'object' ? slide.mobileImage : null
  const scene = !image && slide.scene && slide.scene !== 'none' ? slide.scene : null
  const tabIndex = active ? 0 : -1

  return (
    <div
      className={cn(
        'flex h-full flex-col-reverse lg:grid lg:min-h-[28rem]',
        (image || scene) && 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]',
      )}
    >
      <div className="flex flex-1 flex-col justify-center gap-3 px-4 py-7 sm:gap-4 sm:px-6 sm:py-10 lg:gap-5 lg:py-12 lg:pe-12 lg:ps-[max(2rem,calc((100vw-1424px)/2+2rem))]">
        {slide.kicker && <p className="text-sm text-white/70">{slide.kicker}</p>}
        <h2 className="max-w-[14ch] text-balance text-[1.75rem] font-black leading-[1.3] sm:text-4xl sm:leading-[1.25] lg:text-5xl lg:leading-[1.25]">
          <Title highlight={slide.highlight} title={slide.title} />
        </h2>
        {slide.subtitle && (
          <p className="max-w-md text-[15px] leading-7 text-white/80 sm:text-base">
            {slide.subtitle}
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
          {slide.url && (
            <Link
              className="flex h-12 items-center rounded-xl bg-white px-6 font-bold text-[#17211b] transition-colors hover:bg-white/90"
              href={slide.url}
              tabIndex={tabIndex}
            >
              {slide.cta || 'مشاهده'}
            </Link>
          )}
          {slide.cta2 && slide.url2 && (
            <Link
              className="flex h-12 items-center font-bold underline decoration-white/40 underline-offset-8 hover:decoration-white"
              href={slide.url2}
              tabIndex={tabIndex}
            >
              {slide.cta2}
            </Link>
          )}
        </div>
        {!!slide.highlights?.length && slide.layout !== 'photo' && (
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/70">
            {slide.highlights.map((h, i) => (
              <li key={h.id ?? i}>{h.text}</li>
            ))}
          </ul>
        )}
      </div>

      {image && (
        <div className="relative aspect-[16/10] shrink-0 sm:aspect-[16/9] lg:aspect-auto">
          <Media
            className={cn('absolute inset-0', mobile && 'hidden sm:block')}
            fill
            imgClassName="object-cover"
            priority={first}
            resource={image}
            size="(max-width: 1024px) 100vw, 60vw"
          />
          {mobile && (
            <Media
              className="absolute inset-0 sm:hidden"
              fill
              imgClassName="object-cover"
              priority={first}
              resource={mobile}
              size="100vw"
            />
          )}
        </div>
      )}
      {scene && (
        <div className="flex items-center justify-center pt-6 lg:pt-0">
          <HeroArt priority={first} scene={scene} />
        </div>
      )}
    </div>
  )
}

/** بنر اصلی. چند بنر فقط با دست کاربر عوض می‌شود؛ چرخش خودکار ندارد. */
export const HeroSliderClient = ({ slides }: { slides: NonNullable<Props['slides']> }) => {
  const [index, setIndex] = useState(0)
  const count = slides.length
  const go = (i: number) => setIndex((i + count) % count)

  return (
    <section
      aria-label="بنر اصلی"
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      className="relative overflow-hidden bg-hero text-white"
    >
      <div className="grid">
        {slides.map((slide, i) => (
          <div
            aria-hidden={i !== index}
            className={cn(
              'col-start-1 row-start-1 transition-opacity duration-300',
              i !== index && 'pointer-events-none opacity-0',
            )}
            data-active={i === index}
            key={slide.id ?? i}
          >
            <HeroSlide active={i === index} first={i === 0} slide={slide} />
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="absolute bottom-3 end-4 z-10 flex items-center rounded-xl bg-hero lg:bottom-6 lg:end-8">
          <button
            aria-label="بنر قبلی"
            className="grid size-11 place-items-center"
            onClick={() => go(index - 1)}
            type="button"
          >
            <Icon name="chevron-right" size={20} />
          </button>
          <span aria-live="polite" className="text-sm">
            {toPersianDigits(index + 1)} از {toPersianDigits(count)}
          </span>
          <button
            aria-label="بنر بعدی"
            className="grid size-11 place-items-center"
            onClick={() => go(index + 1)}
            type="button"
          >
            <Icon name="chevron-left" size={20} />
          </button>
        </div>
      )}
    </section>
  )
}

import type { PromoBannersBlock as Props } from '@/payload-types'

import { promoScenes } from '@/components/banners/scenes'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React from 'react'

type Banner = NonNullable<Props['banners']>[number]

const tones = { brand: 'bg-brand-soft', deal: 'bg-deal-soft', fresh: 'bg-muted' } as const

const Text = ({ banner }: { banner: Banner }) => (
  <>
    {banner.kicker && <p className="mb-1 text-sm text-muted-foreground">{banner.kicker}</p>}
    {banner.title && (
      <p className="text-balance text-xl font-black leading-snug sm:text-2xl">{banner.title}</p>
    )}
    {banner.subtitle && <p className="mt-1 text-[15px] text-muted-foreground">{banner.subtitle}</p>}
    {banner.cta && (
      <span className="mt-3 inline-block text-[15px] font-bold underline decoration-border underline-offset-8 transition-colors group-hover:decoration-current">
        {banner.cta}
      </span>
    )}
  </>
)

/** با عکس: عکس و زیر آن متن. بدون عکس: متن روی زمینهٔ تخت. */
const BannerCard = ({ banner }: { banner: Banner }) => {
  if (banner.image && typeof banner.image === 'object')
    return (
      <Link className="group block" href={banner.url}>
        <span className="relative mb-4 block aspect-[2/1] overflow-hidden rounded-xl bg-muted">
          <Media
            className="absolute inset-0"
            fill
            imgClassName="object-cover"
            resource={banner.image}
            size="(max-width: 768px) 100vw, 50vw"
          />
        </span>
        <Text banner={banner} />
      </Link>
    )

  const art = promoScenes[banner.scene ?? '']
  return (
    <Link
      className={cn(
        'group flex h-full min-h-48 items-end justify-between gap-4 rounded-xl p-6 sm:p-8',
        tones[banner.tone ?? 'brand'],
      )}
      href={banner.url}
    >
      <span className="min-w-0">
        <Text banner={banner} />
      </span>
      {art && (
        // eslint-disable-next-line @next/next/no-img-element -- شیء از پیش بهینه‌شده
        <img
          alt=""
          className="size-28 shrink-0 self-center object-contain sm:size-36"
          height={144}
          loading="lazy"
          src={`/banners/objects/${art.poster}.webp`}
          width={144}
        />
      )}
    </Link>
  )
}

/** بنرهای میان صفحه: موبایل زیر هم، دسکتاپ دو یا سه‌ستونه */
export const PromoBannersBlock: React.FC<Props> = ({ banners }) => {
  if (!banners?.length) return null

  return (
    <section className="container section-gap">
      <ul
        className={cn(
          'grid gap-x-6 gap-y-8',
          banners.length === 2 && 'md:grid-cols-2',
          banners.length >= 3 && 'md:grid-cols-3',
        )}
      >
        {banners.map((banner) => (
          <li key={banner.id}>
            <BannerCard banner={banner} />
          </li>
        ))}
      </ul>
    </section>
  )
}

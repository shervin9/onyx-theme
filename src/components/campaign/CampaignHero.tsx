import type { Campaign } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React from 'react'

import { CampaignCountdown } from './CampaignCountdown'
import { accentClass, seasonMeta } from './theme'

/**
 * هیروی کمپین. variant="page": بالای صفحهٔ فرود با دکمهٔ رفتن به کیت؛
 * variant="banner": نسخهٔ جمع‌وجور برای صفحهٔ اول با لینک به صفحهٔ کمپین.
 */
export const CampaignHero = ({
  campaign,
  variant = 'page',
}: {
  campaign: Campaign
  variant?: 'banner' | 'page'
}) => {
  const { hero } = campaign
  const season = seasonMeta[campaign.season] ?? seasonMeta.winter
  const image = hero?.image && typeof hero.image === 'object' ? hero.image : null
  const banner = variant === 'banner'
  const href = banner ? `/campaign/${campaign.slug}` : '#campaign-kit'
  const cta = banner ? 'مشاهدهٔ کمپین' : hero?.ctaLabel || 'مشاهدهٔ کیت'
  const Heading = banner ? 'h2' : 'h1'

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl text-white',
        accentClass[hero?.accent ?? 'night'] ?? accentClass.night,
        image && 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]',
      )}
      data-testid={banner ? 'campaign-banner' : 'campaign-hero'}
    >
      {image && (
        <div className="relative aspect-[16/9] lg:order-2 lg:aspect-auto">
          <Media
            fill
            imgClassName="object-cover"
            priority={!banner}
            resource={image}
            size="(max-width: 1024px) 100vw, 30rem"
          />
        </div>
      )}

      <div className={cn('flex flex-col gap-4', banner ? 'p-5 sm:p-7' : 'p-5 sm:p-8 lg:p-10')}>
        <p className="text-sm text-white/80">{hero?.kicker || `کمپین ${season.label}`}</p>

        <div>
          <Heading
            className={cn(
              'text-balance font-black leading-tight',
              banner ? 'text-2xl sm:text-3xl' : 'text-[1.75rem] sm:text-4xl lg:text-5xl',
            )}
          >
            {hero?.headline || campaign.title}
          </Heading>
          {hero?.subtitle && (
            <p className={cn('mt-2 max-w-2xl text-pretty text-white/85', banner ? 'hidden text-sm sm:block' : 'text-sm sm:text-base')}>
              {hero.subtitle}
            </p>
          )}
        </div>

        <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
          {campaign.showCountdown !== false && campaign.endsAt ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-white/75">تا پایان کمپین</span>
              <CampaignCountdown endsAt={campaign.endsAt} size={banner ? 'sm' : 'md'} />
            </div>
          ) : (
            <span />
          )}
          <Link
            className="flex min-h-11 items-center gap-1.5 rounded-lg bg-white px-5 text-sm font-black text-hero transition-colors hover:bg-white/90"
            href={href}
          >
            {cta}
            <Icon name="arrow-left" size={18} />
          </Link>
        </div>
      </div>
    </div>
  )
}

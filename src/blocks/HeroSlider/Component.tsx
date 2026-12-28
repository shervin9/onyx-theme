import type { HeroSliderBlock as Props } from '@/payload-types'

import { getActiveCampaignLink } from '@/components/campaign/data'
import React from 'react'

import { HeroSliderClient } from './Component.client'

/** اسلاید با لینک /campaign/… فقط تا وقتی همان کمپین فعال است نمایش داده می‌شود */
export const HeroSliderBlock: React.FC<Props> = async ({ slides }) => {
  if (!slides?.length) return null
  const needsCheck = slides.some((s) => s.url?.startsWith('/campaign/'))
  const active = needsCheck ? await getActiveCampaignLink().catch(() => null) : null
  const visible = slides.filter(
    (s) => !s.url?.startsWith('/campaign/') || s.url === `/campaign/${active?.slug}`,
  )
  return visible.length ? <HeroSliderClient slides={visible} /> : null
}

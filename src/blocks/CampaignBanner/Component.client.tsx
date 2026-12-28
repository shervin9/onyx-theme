'use client'

import type { CampaignProduct } from '@/components/campaign/data'

import { fitsVehicle } from '@/components/campaign/theme'
import { ProductRail } from '@/components/ProductRail'
import { SectionHeading } from '@/components/SectionHeading'
import { useGarage } from '@/providers/Garage'
import React, { useEffect, useState } from 'react'

/** ریل کالاهای کمپین، فیلترشده با خودروی «گاراژ من»؛ بعد از پایان کمپین در همان صفحه پنهان می‌شود. */
export const CampaignBannerClient = ({
  children,
  endsAt,
  href,
  limit,
  products,
  title,
}: {
  children: React.ReactNode
  endsAt?: string
  href: string
  limit: number
  products: CampaignProduct[]
  title: string
}) => {
  const { vehicle } = useGarage()
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    if (!endsAt) return
    const ms = new Date(endsAt).getTime() - Date.now()
    // setTimeout بیش از ~۲۴ روز سرریز می‌کند
    if (ms > 2 ** 31 - 1) return
    const id = setTimeout(() => setEnded(true), Math.max(0, ms))
    return () => clearTimeout(id)
  }, [endsAt])

  if (ended) return null

  const fitted = products.filter((p) => fitsVehicle(p, vehicle?.id)).slice(0, limit)
  const viewAll = vehicle ? `${href}?car=${encodeURIComponent(vehicle.slug)}` : href

  return (
    <section className="container section-gap" data-testid="campaign-block">
      {children}
      {fitted.length > 0 && (
        <div className="mt-6 sm:mt-8">
          <SectionHeading
            href={viewAll}
            kicker={vehicle ? `مناسب ${vehicle.title}` : undefined}
            title={title}
          />
          <ProductRail products={fitted} />
        </div>
      )}
    </section>
  )
}

import type { Metadata } from 'next'

import { CampaignHero } from '@/components/campaign/CampaignHero'
import { CampaignView } from '@/components/campaign/CampaignView'
import { CouponCard } from '@/components/campaign/CouponCard'
import { getActiveCampaignBySlug, getCampaignData } from '@/components/campaign/data'
import { getVehicleCatalog } from '@/lib/vehicles'
import { redirectOrNotFound } from '@/lib/redirects'
import { docMetadata } from '@/lib/seo'
import React, { Suspense } from 'react'
import { getSite } from '@/lib/site'

type Args = {
  params: Promise<{ slug: string }>
}

/** صفحهٔ کمپین در اولین بازدید ساخته و کش می‌شود (مقصد تبلیغ‌هاست) */
export const generateStaticParams = () => []

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const campaign = await getActiveCampaignBySlug(decodeURIComponent(slug))
  if (!campaign) return { title: 'کمپین پیدا نشد' }

  return docMetadata(campaign, {
    description: campaign.hero?.subtitle || `${campaign.title} — ${(await getSite()).name}`,
    path: `/campaign/${campaign.slug}`,
  })
}

/** صفحهٔ فرود کمپین/کیت فصلی؛ بیرون از بازهٔ زمانی یا غیرفعال → ۴۰۴ */
export default async function CampaignPage({ params }: Args) {
  const { slug } = await params
  const campaign =
    (await getActiveCampaignBySlug(decodeURIComponent(slug))) ??
    (await redirectOrNotFound(`/campaign/${slug}`))

  const [data, catalog] = await Promise.all([getCampaignData(campaign), getVehicleCatalog()])

  return (
    <article className="container flex flex-col gap-5 pb-16 pt-4 sm:gap-8 sm:pt-6">
      <CampaignHero campaign={campaign} />
      {campaign.couponCode && (
        <Suspense fallback={<div className="h-[136px] rounded-2xl bg-card sm:h-[76px]" />}>
          <CouponCard code={campaign.couponCode} note={campaign.couponNote} />
        </Suspense>
      )}
      <CampaignView catalog={catalog} kits={data.kits} rest={data.rest} />
    </article>
  )
}

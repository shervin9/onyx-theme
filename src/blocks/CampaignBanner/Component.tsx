import type { CampaignBannerBlock as Props } from '@/payload-types'

import { CampaignHero } from '@/components/campaign/CampaignHero'
import { getActiveCampaign, getCampaignData } from '@/components/campaign/data'
import React from 'react'

import { CampaignBannerClient } from './Component.client'
import { relationId } from '@onyx/core/shared'

/** بلوک «کمپین فعال» صفحهٔ اول */
export const CampaignBannerBlock: React.FC<Props> = async ({ campaign: picked, limit, title }) => {
  const id = picked && relationId(picked)
  const campaign = await getActiveCampaign(id ?? undefined)
  if (!campaign) return null

  const { all } = await getCampaignData(campaign)
  if (!all.length) return null

  return (
    <CampaignBannerClient
      endsAt={campaign.endsAt ?? undefined}
      href={`/campaign/${campaign.slug}`}
      limit={limit ?? 10}
      products={all}
      title={title || 'کیت کمپین'}
    >
      <CampaignHero campaign={campaign} variant="banner" />
    </CampaignBannerClient>
  )
}

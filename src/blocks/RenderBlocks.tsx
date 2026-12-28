import { BannerBlock } from '@/blocks/Banner/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { CampaignBannerBlock } from '@/blocks/CampaignBanner/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { CategoryGridBlock } from '@/blocks/CategoryGrid/Component'
import { FeaturesBlock } from '@/blocks/Features/Component'
import { HeroSliderBlock } from '@/blocks/HeroSlider/Component'
import { VehicleMarqueeBlock } from '@/blocks/VehicleMarquee/Component'
import { RecentlyViewed } from '@/components/RecentlyViewed'
import { ProductRailBlock } from '@/blocks/ProductRail/Component'
import { PromoBannersBlock } from '@/blocks/PromoBanners/Component'
import { VehicleFinderBlock } from '@/blocks/VehicleFinder/Component'
import { toKebabCase } from '@/utilities/toKebabCase'
import React, { Fragment } from 'react'

import type { Page } from '../payload-types'

const blockComponents = {
  banner: BannerBlock,
  campaignBanner: CampaignBannerBlock,
  categoryGrid: CategoryGridBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  features: FeaturesBlock,
  formBlock: FormBlock,
  heroSlider: HeroSliderBlock,
  recentlyViewed: ({ title }: { title?: string | null }) => (
    <RecentlyViewed title={title ?? undefined} />
  ),
  vehicleMarquee: VehicleMarqueeBlock,
  mediaBlock: MediaBlock,
  productRail: ProductRailBlock,
  promoBanners: PromoBannersBlock,
  vehicleFinder: VehicleFinderBlock,
}

/** بلوک‌هایی که خودشان کانتینر و فاصلهٔ بخش (section-gap) را مدیریت می‌کنند */
const selfSpaced = new Set<string>([
  'campaignBanner',
  'heroSlider',
  'vehicleFinder',
  'features',
  'categoryGrid',
  'productRail',
  'promoBanners',
  'recentlyViewed',
  'vehicleMarquee',
])

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = (props) => {
  const { blocks } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <Fragment>
        {blocks.map((block, index) => {
          const { blockName, blockType } = block

          if (blockType && blockType in blockComponents) {
            // props هر بلوک همان شکل payload-types است؛ union همهٔ بلوک‌ها را TS نمی‌تواند به هر کامپوننت نسبت دهد
            const Block = blockComponents[blockType] as React.ComponentType<Record<string, unknown>>

            if (Block) {
              return (
                <div className={selfSpaced.has(blockType) ? undefined : 'section-gap'} key={index}>
                  <Block id={toKebabCase(blockName!)} {...block} />
                </div>
              )
            }
          }
          return null
        })}
      </Fragment>
    )
  }

  return null
}

import type { Product } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { RichText } from '@/components/RichText'
import React from 'react'

import { siteConfig } from '@/site.config'

import { FitmentList } from './FitCheck'
import { REVIEWS_ID } from './ProductReviews'
import { hasSpecs, ProductSpecs } from './ProductSpecs'
import { SectionTabs } from './SectionTabs'

type Section = { id: string; tab?: string; title: string; body: React.ReactNode }

/**
 * جزئیات محصول: در دسکتاپ ردیف‌های باز زیر گالری، در موبایل نوار زبانه‌های چسبان و بخش‌های پشت‌سرهم.
 */
export const ProductDetails = ({
  description,
  features,
  product,
  reviews,
}: {
  description: Product['description']
  features: string[]
  product: Product
  /** بخش نظرها زیر جزئیات هست و زبانه می‌خواهد */
  reviews: boolean
}) => {
  const sections: Section[] = [
    features.length > 0 && {
      body: (
        <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
          {features.map((item) => (
            <li className="flex items-start gap-2 text-sm leading-6" key={item}>
              <Icon
                className="mt-0.5 shrink-0 text-muted-foreground"
                name="check"
                size={20}
              />
              {item}
            </li>
          ))}
        </ul>
      ),
      id: 'pdp-features',
      title: 'ویژگی‌ها',
    },
    description && {
      body: <RichText className="mx-0 max-w-[68ch]" data={description} enableGutter={false} enableProse />,
      id: 'pdp-intro',
      tab: 'معرفی',
      title: 'معرفی محصول',
    },
    hasSpecs(product) && {
      body: <ProductSpecs product={product} />,
      id: 'pdp-specs',
      tab: 'مشخصات',
      title: 'مشخصات فنی',
    },
    siteConfig.features.vehicles && {
      body: <FitmentList fitment={product.fitment} />,
      id: 'pdp-fitment',
      tab: 'سازگاری',
      title: 'سازگاری با خودرو',
    },
  ].filter(Boolean) as Section[]

  const heading = (s: Section) => (
    <span className="text-lg font-black">{s.title}</span>
  )

  return (
    <>
      {/* موبایل */}
      <div className="flex flex-col lg:hidden">
        <SectionTabs
          tabs={[
            ...sections.filter((s) => s.tab).map((s) => ({ id: s.id, label: s.tab! })),
            ...(reviews ? [{ id: REVIEWS_ID, label: 'نظرها' }] : []),
          ]}
        />
        {sections.map((s) => (
          <section
            aria-labelledby={`${s.id}-h`}
            className="scroll-mt-28 border-b py-6 last:border-b-0"
            id={s.id}
            key={s.id}
          >
            <h2 className="mb-4" id={`${s.id}-h`}>
              {heading(s)}
            </h2>
            {s.body}
          </section>
        ))}
      </div>

      {/* دسکتاپ: همهٔ بخش‌ها باز، زیر هم */}
      <div className="hidden lg:block">
        {sections.map((s) => (
          <section className="grid grid-cols-[11rem_minmax(0,1fr)] gap-8 border-t py-8" key={s.id}>
            <h2>{heading(s)}</h2>
            {s.body}
          </section>
        ))}
      </div>
    </>
  )
}

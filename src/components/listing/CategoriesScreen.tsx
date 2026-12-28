'use client'

import type { VehicleCatalog } from '@/lib/vehicles'
import type { CategoryTile } from '@/lib/categories'

import { CategoryTiles } from '@/components/CategoryTiles'
import { Icon } from '@/components/icons/Icon'
import { cn } from '@/utilities/cn'
import { SegmentedControl } from '@kashi-ui/react'
import Link from 'next/link'
import React, { useState } from 'react'

import { VehicleBrandAccordion } from './VehicleBrandAccordion'
import { siteConfig } from '@/site.config'

type Props = {
  catalog: VehicleCatalog
  categories: CategoryTile[]
}

const TABS = [
  { label: 'دسته‌بندی کالا', value: 'category' },
  { label: 'بر اساس خودرو', value: 'car' },
]

/** منوی دسته‌بندی‌ها (مثل CategoryScreen ایران‌اسپورتر): دو زبانهٔ «دسته‌بندی کالا» و «بر اساس خودرو». */
export const CategoriesScreen = ({ catalog, categories }: Props) => {
  const [tab, setTab] = useState('category')
  const [activeBrand, setActiveBrand] = useState<number>(catalog.brands[0]?.id ?? 0)

  const models = catalog.vehicles.filter((v) => v.brandId === activeBrand)

  return (
    <div className="container py-4 lg:py-8">
      <h1 className="mb-5 text-xl font-black lg:mb-7 lg:text-[1.75rem]">دسته‌بندی‌ها</h1>

      {siteConfig.features.vehicles && (
        <div className="sticky top-16 z-20 -mx-4 bg-card/95 px-4 pb-3 pt-1 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:max-w-md lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
          <SegmentedControl
            aria-label="نوع دسته‌بندی"
            block
            onChange={setTab}
            options={TABS}
            size="md"
            value={tab}
          />
        </div>
      )}

      {tab === 'category' ? (
        <>
          <CategoryTiles categories={categories} />
          <Link
            className="mt-8 inline-flex min-h-11 items-center font-bold underline decoration-border underline-offset-8 hover:decoration-current"
            href="/shop"
          >
            دیدن همهٔ محصولات
          </Link>
        </>
      ) : (
        <>
          {/* موبایل: برندها آکاردئونی، مدل‌ها زیر هر برند */}
          <div className="rounded-2xl bg-card px-4 shadow-card ring-1 ring-border lg:hidden">
            <VehicleBrandAccordion catalog={catalog} hrefFor={(v) => `/shop?car=${encodeURIComponent(v.slug)}`} />
          </div>

          {/* دسکتاپ: فهرست برندها کنار شبکهٔ مدل‌های برند انتخابی */}
          <div className="hidden gap-6 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
            <ul className="flex flex-col gap-1 rounded-2xl bg-card p-2 shadow-card ring-1 ring-border">
              {catalog.brands.map((b) => (
                <li key={b.id}>
                  <button
                    aria-pressed={activeBrand === b.id}
                    className={cn(
                      'flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-sm',
                      activeBrand === b.id ? 'bg-brand-soft font-bold text-brand-text' : 'hover:bg-accent',
                    )}
                    onClick={() => setActiveBrand(b.id)}
                    type="button"
                  >
                    {b.title}
                    <Icon name="chevron-left" size={18} />
                  </button>
                </li>
              ))}
            </ul>
            <ul className="grid grid-cols-3 gap-3 xl:grid-cols-4">
              {models.map((v) => (
                <li key={v.id}>
                  <Link
                    className="flex min-h-14 items-center gap-3 rounded-2xl bg-card px-4 text-sm font-medium shadow-card ring-1 ring-border hover:shadow-lg"
                    href={`/shop?car=${encodeURIComponent(v.slug)}`}
                  >
                    <Icon className="text-brand-text" name="car" size={22} />
                    {v.model}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}

'use client'

import { toPersianDigits } from '@onyx/core/persian'
import { Button } from '@kashi-ui/react'
import React, { useState } from 'react'

import { useListing } from './context'
import { countActiveFilters, clearFilters } from './params'
import { FilterAccordionRow } from './FilterAccordionRow'
import { BrandOptions, CategoryOptions, FilterSearch, PriceFilter, priceSummary, StockSwitchRow } from './FilterControls'
import { useSelectedVehicle, VehicleFilter } from './VehicleFilter'
import { siteConfig } from '@/site.config'

/** سایدبار فیلترهای دسکتاپ */
export const FilterPanel = () => {
  const { facets, navigate, params } = useListing()
  const vehicle = useSelectedVehicle()
  const [brandQuery, setBrandQuery] = useState('')
  const active = countActiveFilters(params)
  const count = (n: number) => (n ? `${toPersianDigits(n)} مورد` : undefined)

  return (
    <div className="pb-3">
      <div className="flex min-h-11 items-center justify-between">
        <h2 className="font-black">فیلترها</h2>
        {active > 0 && (
          <Button onClick={() => navigate(clearFilters(params))} size="xs" variant="link">
            حذف همهٔ فیلترها
          </Button>
        )}
      </div>

      {siteConfig.features.vehicles && (
        <FilterAccordionRow defaultOpen summary={vehicle?.title} title="خودرو">
          <VehicleFilter />
        </FilterAccordionRow>
      )}

      <FilterAccordionRow
        defaultOpen
        summary={count(params.category.length)}
        title="دسته‌بندی"
      >
        <CategoryOptions />
      </FilterAccordionRow>

      {facets.brands.length > 0 && (
        <FilterAccordionRow
          defaultOpen={params.brand.length > 0}
          summary={count(params.brand.length)}
          title="برند سازنده"
        >
          {facets.brands.length > 8 && (
            <div className="mb-2">
              <FilterSearch onChange={setBrandQuery} placeholder="جستجوی برند" value={brandQuery} />
            </div>
          )}
          <div className="max-h-64 overflow-y-auto overscroll-contain">
            <BrandOptions query={brandQuery} />
          </div>
        </FilterAccordionRow>
      )}

      <FilterAccordionRow
        defaultOpen={Boolean(params.min || params.max)}
        summary={priceSummary(params.min, params.max)}
        title="محدودهٔ قیمت"
      >
        <PriceFilter />
      </FilterAccordionRow>

      <StockSwitchRow />
    </div>
  )
}

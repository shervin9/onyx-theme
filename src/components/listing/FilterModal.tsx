'use client'

import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { Button } from '@kashi-ui/react'
import * as Dialog from '@radix-ui/react-dialog'
import React, { useState } from 'react'

import { useListing } from './context'
import { clearFilters, countActiveFilters } from './params'
import { DrillRow, FilterAccordionRow } from './FilterAccordionRow'
import { BrandOptions, CategoryOptions, FilterSearch, PriceFilter, priceSummary, StockSwitchRow } from './FilterControls'
import { SelectedVehicleChip, usePickVehicle, useSelectedVehicle } from './VehicleFilter'
import { VehicleBrandAccordion } from './VehicleBrandAccordion'
import { siteConfig } from '@/site.config'

type View = 'brand' | 'category' | 'root' | 'vehicle'

const VIEW_TITLES: Record<View, string> = {
  brand: 'برند سازنده',
  category: 'دسته‌بندی',
  root: 'فیلترها',
  vehicle: 'خودرو',
}

const SEARCH_PLACEHOLDER: Record<Exclude<View, 'root'>, string> = {
  brand: 'جستجوی برند',
  category: 'جستجوی دسته‌بندی',
  vehicle: 'جستجوی برند یا مدل خودرو',
}

/**
 * پنجرهٔ تمام‌صفحهٔ فیلترها در موبایل (مثل FilterModal ایران‌اسپورتر): لایهٔ اول فهرست ردیف‌هاست،
 * فهرست‌های بلند (خودرو، دسته، برند) به لایهٔ دوم با جستجو می‌روند. فیلترها همان لحظه اعمال می‌شوند
 * و دکمهٔ پایین فقط پنجره را می‌بندد و تعداد نتایج را نشان می‌دهد.
 */
export const FilterModal = ({ onOpenChange, open }: { onOpenChange: (open: boolean) => void; open: boolean }) => {
  const { catalog, facets, navigate, params, pending, total } = useListing()
  const vehicle = useSelectedVehicle()
  const pick = usePickVehicle()
  const [view, setView] = useState<View>('root')
  const [query, setQuery] = useState('')
  const active = countActiveFilters(params)

  const go = (next: View) => {
    setQuery('')
    setView(next)
  }

  const close = (next: boolean) => {
    if (!next) go('root')
    onOpenChange(next)
  }

  const count = (n: number) => (n ? `${toPersianDigits(n)} مورد` : undefined)

  return (
    <Dialog.Root onOpenChange={close} open={open}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[60] flex flex-col bg-card outline-none lg:hidden"
        >
          <Dialog.Title className="sr-only">فیلترها</Dialog.Title>

          <div className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            {view === 'root' ? (
              <Dialog.Close
                aria-label="بستن"
                className="-ms-2 grid size-10 place-items-center rounded-xl hover:bg-accent"
              >
                <Icon name="close" size={22} />
              </Dialog.Close>
            ) : (
              <button
                aria-label="بازگشت"
                className="-ms-2 grid size-10 place-items-center rounded-xl hover:bg-accent"
                onClick={() => go('root')}
                type="button"
              >
                <Icon name="arrow-right" size={22} />
              </button>
            )}
            <h2 className="flex-1 text-[15px] font-bold">{VIEW_TITLES[view]}</h2>
          </div>

          {view !== 'root' && (
            <div className="shrink-0 border-b p-4">
              <FilterSearch onChange={setQuery} placeholder={SEARCH_PLACEHOLDER[view]} value={query} />
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4">
            {view === 'root' && (
              <>
                {siteConfig.features.vehicles && (
                  <DrillRow onClick={() => go('vehicle')} summary={vehicle?.title} title="خودرو" />
                )}
                <DrillRow
                  onClick={() => go('category')}
                  summary={
                    params.category.length === 1
                      ? facets.categories.find((c) => String(c.id) === params.category[0])?.title
                      : count(params.category.length)
                  }
                  title="دسته‌بندی"
                />
                {facets.brands.length > 0 && (
                  <DrillRow
                    onClick={() => go('brand')}
                    summary={params.brand.length === 1 ? params.brand[0] : count(params.brand.length)}
                    title="برند سازنده"
                  />
                )}
                <FilterAccordionRow
                  defaultOpen={Boolean(params.min || params.max)}
                  summary={priceSummary(params.min, params.max)}
                  title="محدودهٔ قیمت"
                >
                  <PriceFilter />
                </FilterAccordionRow>
                <StockSwitchRow />
              </>
            )}

            {view === 'vehicle' && (
              <div className="flex flex-col gap-3 py-3">
                <SelectedVehicleChip />
                <VehicleBrandAccordion
                  catalog={catalog}
                  onPick={(v) => {
                    pick(v)
                    go('root')
                  }}
                  query={query}
                  selectedSlug={params.car}
                />
              </div>
            )}

            {view === 'category' && <CategoryOptions query={query} />}
            {view === 'brand' && <BrandOptions query={query} />}
          </div>

          <div className="flex shrink-0 items-center gap-2 border-t p-4 pb-safe">
            {active > 0 && (
              <Button onClick={() => navigate(clearFilters(params))} size="lg" variant="secondary">
                حذف همه
              </Button>
            )}
            <Button block className="flex-1" loading={pending} onClick={() => close(false)} size="lg" variant="primary">
              {`مشاهدهٔ ${toPersianDigits(total)} محصول`}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

'use client'

import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { Badge } from '@kashi-ui/react'
import React from 'react'

import { useGarage } from '@/providers/Garage'

import { useListing } from './context'
import { clearFilters, countActiveFilters } from './params'
import { priceSummary } from './FilterControls'
import { useSelectedVehicle } from './VehicleFilter'

/** چیپ‌های فیلترهای فعال؛ با لمس × هر فیلتر برداشته می‌شود. */
export const ActiveChips = ({ scroll }: { scroll?: boolean }) => {
  const { basePath, facets, navigate, params } = useListing()
  const vehicle = useSelectedVehicle()
  const { vehicle: mine } = useGarage()
  // موبایل نوار کناری «خودروی من» را ندارد؛ پیشنهاد فیلتر با خودروی گاراژ همین‌جا نمایش داده می‌شود
  const suggestMine = scroll && mine && params.car !== mine.slug ? mine : null

  const chips: { icon?: string; key: string; label: string; remove: () => void }[] = []

  if (params.q && basePath !== '/search') {
    chips.push({ icon: 'search', key: 'q', label: `«${params.q}»`, remove: () => navigate({ q: undefined }) })
  }
  if (vehicle) {
    chips.push({ icon: 'car', key: 'car', label: vehicle.title, remove: () => navigate({ car: undefined }) })
  }
  for (const id of params.category) {
    const c = facets.categories.find((x) => String(x.id) === id)
    if (c) {
      chips.push({
        key: `c${id}`,
        label: c.title,
        remove: () => navigate({ category: params.category.filter((x) => x !== id) }),
      })
    }
  }
  for (const b of params.brand) {
    chips.push({ key: `b${b}`, label: b, remove: () => navigate({ brand: params.brand.filter((x) => x !== b) }) })
  }
  if (params.min || params.max) {
    chips.push({
      key: 'price',
      label: `قیمت ${priceSummary(params.min, params.max)}`,
      remove: () => navigate({ max: undefined, min: undefined }),
    })
  }
  if (params.inStock) {
    chips.push({ key: 'stock', label: 'فقط موجود', remove: () => navigate({ inStock: false }) })
  }

  if (!chips.length && !suggestMine) return null

  return (
    <div
      className={
        scroll
          ? 'no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6'
          : 'flex flex-wrap items-center gap-2'
      }
    >
      {suggestMine && (
        <button
          className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-dashed border-brand px-3 text-xs font-bold text-brand-text"
          onClick={() => navigate({ car: suggestMine.slug })}
          type="button"
        >
          <Icon name="car" size={16} />
          {`فقط مناسب ${suggestMine.title}`}
        </button>
      )}
      {chips.map((c) => (
        <Badge
          className="shrink-0 [&_button]:relative [&_button]:after:absolute [&_button]:after:-inset-x-2 [&_button]:after:-inset-y-3 [&_button]:after:content-['']"
          icon={c.icon ? <Icon name={c.icon} size={14} /> : undefined}
          key={c.key}
          onRemove={c.remove}
          removeLabel={`حذف فیلتر ${c.label}`}
          size="lg"
          tone="brand"
        >
          {c.label}
        </Badge>
      ))}
      {countActiveFilters(params) > 1 && (
        <button
          className="min-h-11 shrink-0 px-2 text-xs font-bold text-muted-foreground hover:text-foreground"
          onClick={() => navigate(clearFilters(params))}
          type="button"
        >
          {`حذف همه (${toPersianDigits(countActiveFilters(params))})`}
        </button>
      )}
    </div>
  )
}

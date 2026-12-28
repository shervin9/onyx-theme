'use client'

import type { CatalogVehicle } from '@/lib/vehicles'

import { Icon } from '@/components/icons/Icon'
import { useGarage } from '@/providers/Garage'
import { Button, Select } from '@kashi-ui/react'
import React, { useMemo, useState } from 'react'

import { useListing } from './context'

/** خودروی انتخاب‌شده در فیلتر (یا null) */
export const useSelectedVehicle = () => {
  const { catalog, params } = useListing()
  return params.car ? (catalog.vehicles.find((v) => v.slug === params.car) ?? null) : null
}

/** انتخاب خودرو در فیلترها؛ خودرو در «گاراژ من» هم ذخیره می‌شود. */
export const usePickVehicle = () => {
  const { navigate } = useListing()
  const { setVehicle } = useGarage()
  return (v: CatalogVehicle) => {
    setVehicle({ id: v.id, slug: v.slug, title: v.title })
    navigate({ car: v.slug })
  }
}

/** چیپ خودروی انتخابی با دکمهٔ حذف */
export const SelectedVehicleChip = () => {
  const { navigate } = useListing()
  const vehicle = useSelectedVehicle()
  if (!vehicle) return null

  return (
    <div className="flex items-center gap-3 rounded-xl bg-brand-soft p-2 ps-3 text-brand-text">
      <Icon className="shrink-0" name="car" size={22} />
      <span className="min-w-0 flex-1 truncate text-sm font-bold">{vehicle.title}</span>
      <Button onClick={() => navigate({ car: undefined })} size="xs" variant="tertiary">
        حذف
      </Button>
    </div>
  )
}

/** دسکتاپ: چیپ + انتخاب برند → مدل */
export const VehicleFilter = () => {
  const { catalog } = useListing()
  const selected = useSelectedVehicle()
  const pick = usePickVehicle()
  const { vehicle: mine } = useGarage()
  const { navigate, params } = useListing()
  const [brandId, setBrandId] = useState(selected ? String(selected.brandId) : '')

  const models = useMemo(
    () => catalog.vehicles.filter((v) => String(v.brandId) === brandId),
    [brandId, catalog.vehicles],
  )

  return (
    <div className="flex flex-col gap-3">
      <SelectedVehicleChip />

      {mine && params.car !== mine.slug && (
        <Button
          block
          iconStart={<Icon name="car" size={18} />}
          onClick={() => navigate({ car: mine.slug })}
          size="md"
          variant="secondary"
        >
          خودروی من: {mine.title}
        </Button>
      )}

      <Select
        aria-label="برند خودرو"
        onChange={(e) => setBrandId(e.target.value)}
        options={catalog.brands.map((b) => ({ label: b.title, value: String(b.id) }))}
        placeholder="برند خودرو"
        value={brandId}
      />
      <Select
        aria-label="مدل خودرو"
        disabled={!brandId}
        onChange={(e) => {
          const v = catalog.vehicles.find((x) => String(x.id) === e.target.value)
          if (v) pick(v)
        }}
        options={models.map((m) => ({ label: m.model, value: String(m.id) }))}
        placeholder={brandId ? 'مدل خودرو' : 'اول برند را انتخاب کنید'}
        value={selected && String(selected.brandId) === brandId ? String(selected.id) : ''}
      />
    </div>
  )
}

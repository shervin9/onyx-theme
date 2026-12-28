'use client'

import type { VehicleCatalog } from '@/lib/vehicles'

import { Icon } from '@/components/icons/Icon'
import { useGarage } from '@/providers/Garage'
import { cn } from '@/utilities/cn'
import { Button, Select } from '@kashi-ui/react'
import { useRouter } from 'next/navigation'
import React, { useMemo, useState } from 'react'

type Props = {
  catalog: VehicleCatalog
  className?: string
  /** چیدمان افقی در دسکتاپ (برای هیرو)؛ در موبایل همیشه عمودی است */
  inline?: boolean
  /** بعد از انتخاب، به فروشگاه با فیلتر خودرو برود */
  navigate?: boolean
  onSelected?: () => void
}

export const VehicleSelectorClient: React.FC<Props> = ({
  catalog,
  className,
  inline = false,
  navigate = true,
  onSelected,
}) => {
  const router = useRouter()
  const { vehicle, setVehicle } = useGarage()

  const initialBrand = vehicle
    ? catalog.vehicles.find((v) => v.id === vehicle.id)?.brandId
    : undefined

  const [brandId, setBrandId] = useState<string>(initialBrand ? String(initialBrand) : '')
  const [vehicleId, setVehicleId] = useState<string>(vehicle ? String(vehicle.id) : '')

  const models = useMemo(
    () => catalog.vehicles.filter((v) => String(v.brandId) === brandId),
    [brandId, catalog.vehicles],
  )

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const selected = catalog.vehicles.find((v) => String(v.id) === vehicleId)
    if (!selected) return

    setVehicle({ id: selected.id, slug: selected.slug, title: selected.title })
    onSelected?.()
    if (navigate) router.push(`/shop?car=${encodeURIComponent(selected.slug)}`)
  }

  return (
    <form
      className={cn(
        'grid gap-3',
        inline && 'md:grid-cols-[1fr_1fr_auto] md:items-end',
        className,
      )}
      onSubmit={submit}
    >
      <Select
        label="برند خودرو"
        onChange={(e) => {
          setBrandId(e.target.value)
          setVehicleId('')
        }}
        options={catalog.brands.map((b) => ({ label: b.title, value: String(b.id) }))}
        placeholder="انتخاب برند"
        size="lg"
        value={brandId}
      />
      <Select
        disabled={!brandId}
        label="مدل"
        onChange={(e) => setVehicleId(e.target.value)}
        options={models.map((m) => ({ label: m.model, value: String(m.id) }))}
        placeholder={brandId ? 'انتخاب مدل' : 'اول برند را انتخاب کنید'}
        size="lg"
        value={vehicleId}
      />
      <Button
        block
        disabled={!vehicleId}
        iconStart={<Icon name="search" size={20} />}
        size="lg"
        type="submit"
        variant="primary"
      >
        نمایش لوازم سازگار
      </Button>
    </form>
  )
}

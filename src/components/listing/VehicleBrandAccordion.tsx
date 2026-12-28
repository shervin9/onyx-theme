'use client'

import type { CatalogVehicle, VehicleCatalog } from '@/lib/vehicles'

import { Icon } from '@/components/icons/Icon'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React, { useState } from 'react'

type Props = {
  catalog: VehicleCatalog
  /** با href، مدل‌ها لینک‌اند (صفحهٔ دسته‌بندی‌ها)؛ بدون آن، دکمه و onPick */
  hrefFor?: (v: CatalogVehicle) => string
  onPick?: (v: CatalogVehicle) => void
  query?: string
  selectedSlug?: string
}

/** فهرست برندهای خودرو؛ لمس هر برند مدل‌هایش را باز می‌کند. */
export const VehicleBrandAccordion = ({ catalog, hrefFor, onPick, query = '', selectedSlug }: Props) => {
  const q = query.trim()
  const initial = catalog.vehicles.find((v) => v.slug === selectedSlug)?.brandId ?? null
  const [openId, setOpenId] = useState<null | number>(initial)

  const rows = catalog.brands
    .map((brand) => {
      const models = catalog.vehicles.filter((v) => v.brandId === brand.id)
      const brandMatch = !q || brand.title.includes(q)
      return {
        brand,
        models: brandMatch ? models : models.filter((m) => m.model.includes(q) || m.title.includes(q)),
        visible: brandMatch || models.some((m) => m.model.includes(q) || m.title.includes(q)),
      }
    })
    .filter((r) => r.visible && r.models.length > 0)

  if (!rows.length) return <p className="py-8 text-center text-sm text-muted-foreground">خودرویی پیدا نشد</p>

  return (
    <ul className="flex flex-col">
      {rows.map(({ brand, models }) => {
        const open = q ? true : openId === brand.id
        return (
          <li className="border-b last:border-b-0" key={brand.id}>
            <button
              aria-expanded={open}
              className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-sm font-bold"
              onClick={() => setOpenId(open && !q ? null : brand.id)}
              type="button"
            >
              {brand.title}
              <Icon
                className={cn('shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')}
                name="chevron-down"
                size={18}
              />
            </button>
            {open && (
              <ul className="grid grid-cols-2 gap-2 pb-3">
                {models.map((v) => {
                  const cls = cn(
                    'flex min-h-11 w-full items-center rounded-xl bg-muted px-3 text-start text-sm transition-colors hover:bg-brand-soft hover:text-brand-text',
                    selectedSlug === v.slug && 'bg-brand-soft font-bold text-brand-text',
                  )
                  return (
                    <li key={v.id}>
                      {hrefFor ? (
                        <Link className={cls} href={hrefFor(v)}>
                          {v.model}
                        </Link>
                      ) : (
                        <button className={cls} onClick={() => onPick?.(v)} type="button">
                          {v.model}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </li>
        )
      })}
    </ul>
  )
}

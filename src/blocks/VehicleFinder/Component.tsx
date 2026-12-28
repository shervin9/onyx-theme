import type { VehicleFinderBlock as Props } from '@/payload-types'

import { VehicleSelectorClient } from '@/components/VehicleSelector/index.client'
import { getVehicleCatalog } from '@/lib/vehicles'
import React from 'react'

/**
 * نوار «جستجو بر اساس خودرو» درست زیر بنر اصلی
 */
export const VehicleFinderBlock: React.FC<Props> = async ({ heading, subheading }) => {
  const catalog = await getVehicleCatalog()

  return (
    <section className="border-b bg-card">
      <div className="container grid gap-4 py-5 lg:grid-cols-[minmax(0,20rem)_1fr] lg:items-end lg:gap-8 lg:py-6">
        <div>
          <p className="text-lg font-black">{heading}</p>
          {subheading && <p className="mt-1 text-sm text-muted-foreground">{subheading}</p>}
        </div>
        <VehicleSelectorClient catalog={catalog} inline />
      </div>
    </section>
  )
}

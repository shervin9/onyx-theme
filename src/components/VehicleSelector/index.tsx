import { getVehicleCatalog } from '@/lib/vehicles'
import React from 'react'

import { VehicleSelectorClient } from './index.client'

export const VehicleSelector = async ({ className }: { className?: string }) => {
  const catalog = await getVehicleCatalog()
  return <VehicleSelectorClient catalog={catalog} className={className} />
}

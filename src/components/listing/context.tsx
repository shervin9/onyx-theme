'use client'

import { createContext, useContext } from 'react'

import type { ListingFacets } from './query'
import type { ListingParams } from './params'
import type { VehicleCatalog } from '@/lib/vehicles'

export type ListingContextValue = {
  basePath: string
  catalog: VehicleCatalog
  facets: ListingFacets
  /** تغییر فیلتر: نشانی را عوض می‌کند و صفحه را به ۱ برمی‌گرداند */
  navigate: (patch: Partial<ListingParams>) => void
  /** مقدار خوش‌بینانه: بلافاصله بعد از کلیک، پیش از رسیدن پاسخ سرور */
  params: ListingParams
  pending: boolean
  total: number
}

const ListingContext = createContext<ListingContextValue | null>(null)

export const ListingProvider = ListingContext.Provider

export const useListing = () => {
  const ctx = useContext(ListingContext)
  if (!ctx) throw new Error('useListing باید داخل ListingFrame استفاده شود')
  return ctx
}

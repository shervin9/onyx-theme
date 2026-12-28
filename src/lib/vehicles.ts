import type { Vehicle, VehicleBrand } from '@/payload-types'

import { relationId } from '@onyx/core/shared'

import { cached, onyx } from './onyx'

export type CatalogVehicle = {
  brandId: number
  id: number
  model: string
  popular: boolean
  slug: string
  title: string
}

export type CatalogBrand = { id: number; slug: string; title: string }

export type VehicleCatalog = { brands: CatalogBrand[]; vehicles: CatalogVehicle[] }

/** فهرست کامل برندها و مدل‌ها برای انتخاب‌گر خودرو (کوچک است و کش می‌شود). */
export const getVehicleCatalog = async (): Promise<VehicleCatalog> => {
  const [brands, vehicles] = await Promise.all([
    onyx.data.find<VehicleBrand>(
      'vehicle-brands',
      {
        depth: 0,
        limit: 200,
        pagination: false,
        select: { slug: true, title: true },
        sort: 'sortOrder',
      },
      cached('vehicle-brands'),
    ),
    onyx.data.find<Vehicle>(
      'vehicles',
      {
        depth: 0,
        limit: 1000,
        pagination: false,
        select: { slug: true, brand: true, model: true, popular: true, title: true },
        sort: 'sortOrder',
      },
      cached('vehicles'),
    ),
  ])

  return {
    brands: brands.docs.map(({ id, slug, title }) => ({ id, slug: slug ?? '', title })),
    vehicles: vehicles.docs.map((v) => ({
      brandId: relationId(v.brand),
      id: v.id,
      model: v.model,
      popular: Boolean(v.popular),
      slug: v.slug ?? '',
      title: v.title ?? v.model,
    })),
  }
}

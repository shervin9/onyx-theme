import type { Category, Product, Vehicle } from '@/payload-types'

import { ProductRail } from '@/components/ProductRail'
import { SectionHeading } from '@/components/SectionHeading'
import React from 'react'

import { categoryHref } from '@/lib/categoryHref'
import { toCard } from '@/lib/products'

import { findRailProducts } from './data'

/** «محصولات مرتبط»: مرتبط‌های دستی، و اگر خالی بود، هم‌دسته‌ها. */
export async function RelatedRail({
  category,
  productId,
  related,
}: {
  category?: Category
  productId: number
  related: Product[]
}) {
  const products = related.length
    ? related.map(toCard)
    : category
      ? await findRailProducts({ categories: { in: [category.id] }, id: { not_equals: productId } })
      : []
  if (!products.length) return null
  return (
    <section className="container section-gap">
      <SectionHeading
        href={category ? categoryHref(category) : undefined}
        title="محصولات مرتبط"
      />
      <ProductRail products={products} />
    </section>
  )
}

/** «پیشنهاد برای همین خودرو»: محصولات دیگری که برای اولین خودروی سازگار ثبت شده‌اند. */
export async function VehicleRail({ productId, vehicle }: { productId: number; vehicle: Vehicle }) {
  const products = await findRailProducts({
    'fitment.vehicles': { in: [vehicle.id] },
    id: { not_equals: productId },
  })
  if (!products.length) return null
  return (
    <section className="container section-gap">
      <SectionHeading
        href={`/shop?car=${encodeURIComponent(vehicle.slug)}`}
        title={`محصولات مناسب ${vehicle.title}`}
      />
      <ProductRail products={products} />
    </section>
  )
}

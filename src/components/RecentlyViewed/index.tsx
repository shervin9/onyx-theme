'use client'

import type { Product } from '@/payload-types'

import { ProductRail } from '@/components/ProductRail'
import { SectionHeading } from '@/components/SectionHeading'
import { getRecentlyViewed } from '@/lib/recentlyViewed'
import React, { useEffect, useState } from 'react'

/** ریل «بازدیدهای اخیر شما» — فقط وقتی تاریخچه‌ای در مرورگر هست نمایش داده می‌شود. */
export const RecentlyViewed = ({ excludeId, title = 'بازدیدهای اخیر شما' }: { excludeId?: number; title?: string }) => {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    const ids = getRecentlyViewed().filter((id) => id !== excludeId)
    if (!ids.length) return
    const query = new URLSearchParams({ depth: '1', limit: String(ids.length) })
    ids.forEach((id, i) => query.append(`where[id][in][${i}]`, String(id)))
    fetch(`/api/products?${query}`)
      .then((r) => r.json())
      .then((data: { docs: Product[] }) => {
        const byId = new Map(data.docs.map((p) => [p.id, p]))
        setProducts(ids.map((id) => byId.get(id)).filter(Boolean) as Product[])
      })
      .catch(() => {})
  }, [excludeId])

  if (!products.length) return null

  return (
    <section className="container section-gap">
      <SectionHeading title={title} />
      <ProductRail products={products} />
    </section>
  )
}

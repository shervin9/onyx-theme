import type { Product, ProductRailBlock as Props } from '@/payload-types'
import type { Where } from '@onyx/sdk'

import { ProductRail } from '@/components/ProductRail'
import { SectionHeading } from '@/components/SectionHeading'
import React from 'react'

import { cached, onyx } from '@/lib/onyx'
import { categoryHref } from '@/lib/categoryHref'
import { toCard } from '@/lib/products'
import { relationId } from '@onyx/core/shared'

const loadProducts = async ({ category, limit, products, source }: Props): Promise<Product[]> => {
  if (source === 'selected') {
    return (products ?? []).filter((p): p is Product => typeof p === 'object')
  }

  // ریل دسته‌ای بدون دسته (مثلاً دسته حذف شده) نباید همهٔ محصولات را نشان دهد
  if (source === 'category' && !category) return []

  const where: Where[] = [{ _status: { equals: 'published' } }]
  if (source === 'category' && category) {
    where.push({ categories: { contains: relationId(category) } })
  }
  if (source === 'deals') where.push({ compareAtPrice: { greater_than: 0 } })

  const result = await onyx.data.find<Product>(
    'products',
    { depth: 1, limit: limit ?? 10, sort: '-createdAt', where: { and: where } },
    cached('products', 'media'),
  )

  return source === 'deals'
    ? result.docs.filter((p) => (p.compareAtPrice ?? 0) > (p.priceInIRT ?? 0))
    : result.docs
}

/** ردیف محصولات. «پیشنهاد ویژه» همان ردیف روی زمینهٔ خنثی است تا از بقیه جدا شود. */
export const ProductRailBlock: React.FC<Props> = async (props) => {
  // ناموجودها آخر ردیف: اول چیزی دیده شود که می‌شود خرید
  const soldOut = (p: Product) => Number(!p.enableVariants && p.inventory === 0)
  const items = (await loadProducts(props)).sort((a, b) => soldOut(a) - soldOut(b)).map(toCard)
  if (!items.length) return null

  const href =
    props.source === 'category' && props.category
      ? typeof props.category === 'object'
        ? categoryHref(props.category)
        : `/shop?category=${props.category}`
      : props.source === 'deals'
        ? '/shop?sort=-compareAtPrice'
        : '/shop'

  const body = (
    <>
      <SectionHeading href={href} kicker={props.kicker ?? undefined} title={props.title} />
      <ProductRail products={items} />
    </>
  )

  if (props.style === 'deal')
    return (
      <section className="section-gap">
        <div className="bg-muted py-10 sm:py-14">
          <div className="container">{body}</div>
        </div>
      </section>
    )

  return <section className="container section-gap">{body}</section>
}

import type { Media as MediaType, Order, Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { ProductPlaceholder } from '@/components/ProductPlaceholder'
import React from 'react'

/** تصویر شاخص یک محصول (اولین تصویر گالری یا تصویر سئو) */
export const productImage = (product: Product): MediaType | undefined => {
  const first = product.gallery?.[0]?.image
  if (first && typeof first === 'object') return first
  const meta = product.meta?.image
  return meta && typeof meta === 'object' ? meta : undefined
}

export const Thumb = ({ className, image }: { className?: string; image?: MediaType }) => (
  <span
    className={cn(
      'packshot grid size-16 shrink-0 place-items-center rounded-xl ring-1 ring-border',
      className,
    )}
  >
    {image ? (
      <Media fill resource={image} size="96px" />
    ) : (
      <ProductPlaceholder size="sm" />
    )}
  </span>
)

/** ردیف حداکثر چهار تصویر کوچک از اقلام سفارش + «+n» */
export const OrderThumbs = ({ items, max = 4 }: { items: Order['items']; max?: number }) => {
  const products = (items ?? []).flatMap((i) =>
    i.product && typeof i.product === 'object' ? [i.product] : [],
  )
  const shown = products.slice(0, max)
  const rest = (items?.length ?? 0) - shown.length

  return (
    <div className="flex items-center gap-2">
      {shown.map((product) => (
        <Thumb className="size-14" image={productImage(product)} key={product.id} />
      ))}
      {rest > 0 && (
        <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-muted text-sm font-bold text-muted-foreground">
          +{toPersianDigits(rest)}
        </span>
      )}
    </div>
  )
}

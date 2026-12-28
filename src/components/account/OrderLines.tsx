import type { Order } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { Price } from '@/components/Price'
import { toPersianDigits } from '@onyx/core/persian'
import Link from 'next/link'
import React from 'react'

import { productImage, Thumb } from './OrderThumbs'

/** اقلام یک سفارش: تصویر، نام (لینک به محصول)، تعداد و جمع ردیف. */
export const OrderLines = ({
  items,
  reviewable = false,
}: {
  items: Order['items']
  /** سفارش ارسال شده است؛ خریدار می‌تواند نظر بدهد */
  reviewable?: boolean
}) => {
  if (!items?.length) return <p className="text-sm text-muted-foreground">اقلامی برای نمایش نیست.</p>

  return (
    <ul className="divide-y">
      {items.map((item, index) => {
        const product = item.product && typeof item.product === 'object' ? item.product : null
        const variant = item.variant && typeof item.variant === 'object' ? item.variant : null
        if (!product) {
          return (
            <li className="py-3 text-sm text-muted-foreground first:pt-0 last:pb-0" key={item.id ?? index}>
              این کالا دیگر موجود نیست.
            </li>
          )
        }
        const unit = item.unitPrice ?? variant?.priceInIRT ?? product.priceInIRT
        const options = variant?.options
          ?.map((o) => (typeof o === 'object' ? o.label : null))
          .filter(Boolean)
          .join('، ')

        return (
          <li className="flex items-center gap-3 py-3 first:pt-0 last:pb-0" key={item.id ?? index}>
            <Thumb image={productImage(product)} />
            <div className="min-w-0 flex-1">
              <Link
                className="line-clamp-2 text-sm font-bold leading-6 hover:text-brand-text"
                href={`/products/${product.slug}${variant ? `?variant=${variant.id}` : ''}`}
              >
                {product.title}
              </Link>
              {options && <p className="text-xs text-muted-foreground">{options}</p>}
              <p className="mt-0.5 text-xs text-muted-foreground">تعداد: {toPersianDigits(item.quantity)}</p>
              {reviewable && (
                <Link
                  className="mt-1 inline-flex min-h-8 items-center gap-1 text-xs font-bold text-brand-text"
                  href={`/products/${product.slug}#pdp-reviews`}
                >
                  <Icon name="star" size={16} />
                  نظر شما دربارهٔ این کالا
                </Link>
              )}
            </div>
            {typeof unit === 'number' && (
              <Price as="span" className="shrink-0 text-sm font-black" amount={unit * item.quantity} />
            )}
          </li>
        )
      })}
    </ul>
  )
}

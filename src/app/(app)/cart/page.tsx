import type { Metadata } from 'next'

import { CartPage } from '@/components/Cart/CartPage'
import React from 'react'

import { cached, onyx } from '@/lib/onyx'
import { PRODUCT_CARD_SELECT, type ProductCard } from '@/lib/products'

export const metadata: Metadata = {
  robots: { index: false },
  title: 'سبد خرید',
}

/** «پیشنهاد برای شما»: تازه‌ترین محصولات؛ کالاهای داخل سبد در کلاینت حذف می‌شوند. */
const getSuggestions = async () => {
  try {
    const { docs } = await onyx.data.find<ProductCard>(
      'products',
      {
        depth: 1,
        limit: 16,
        populate: { variants: { inventory: true, priceInIRT: true } },
        select: PRODUCT_CARD_SELECT,
        sort: '-createdAt',
        where: { _status: { equals: 'published' } },
      },
      cached('products', 'media', 'variants'),
    )
    return docs
  } catch {
    return []
  }
}

export default async function Page() {
  const suggestions = await getSuggestions()
  return <CartPage suggestions={suggestions} />
}

import type { Product } from '@/payload-types'

import { ProductGridItem } from '@/components/ProductGridItem'
import { cn } from '@/utilities/cn'
import React from 'react'

/** جدول منظم محصولات: خانه‌های هم‌اندازه با خط نازک میانشان. className تعداد ستون‌ها را تعیین می‌کند. */
export const ProductGrid = ({
  className = 'sm:grid-cols-3 xl:grid-cols-4',
  products,
}: {
  className?: string
  products: Partial<Product>[]
}) => (
  <div className="shelf">
    <ul className={cn('-mb-px -me-px grid grid-cols-2', className)}>
      {products.map((product) => (
        <li className="border-b border-e" key={product.id}>
          <ProductGridItem product={product} />
        </li>
      ))}
    </ul>
  </div>
)

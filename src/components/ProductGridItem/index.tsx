import type { Product } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { Media } from '@/components/Media'
import { ProductPlaceholder } from '@/components/ProductPlaceholder'
import { DiscountBadge } from '@/components/ui/badges'
import { siteConfig } from '@/site.config'
import { cn } from '@/utilities/cn'
import { toPersianDigits } from '@onyx/core/persian'
import { formatNumber, getPricing } from '@onyx/core/shared'
import Link from 'next/link'
import React from 'react'

type Props = {
  className?: string
  product: Partial<Product>
}

/**
 * خانهٔ محصول در قفسه: جای هر چیز ثابت است (برند یک خط، نام دو خط، قیمت، قیمت قبلی) تا در یک ردیف
 * همه هم‌تراز باشند و با یک نگاه مقایسه شوند.
 */
export const ProductGridItem: React.FC<Props> = ({ className, product }) => {
  const { compareAt, discount, from, price } = getPricing(product)
  const image = product.gallery?.[0]?.image
  const outOfStock = !product.enableVariants && product.inventory === 0
  const fitCount = product.fitment?.vehicles?.length ?? 0

  return (
    <Link
      className={cn(
        'group flex h-full flex-col p-3 focus-visible:ring-inset focus-visible:ring-offset-0 sm:p-5',
        className,
      )}
      href={`/products/${product.slug}`}
    >
      <div className="packshot aspect-square rounded-lg">
        {image && typeof image === 'object' ? (
          <Media
            className="absolute inset-0"
            fill
            imgClassName={outOfStock ? 'opacity-50 grayscale' : undefined}
            resource={image}
            size="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 260px"
          />
        ) : (
          <ProductPlaceholder />
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <span className="h-5 truncate text-xs leading-5 text-muted-foreground">
          {product.manufacturer}
        </span>
        <h3 className="line-clamp-2 h-12 text-sm font-medium leading-6 underline-offset-4 group-hover:underline sm:text-[15px]">
          {product.title}
        </h3>

        <div className="mt-3 h-7 whitespace-nowrap leading-7">
          {outOfStock ? (
            <span className="text-sm text-muted-foreground">ناموجود</span>
          ) : (
            typeof price === 'number' && (
              <>
                {from && <span className="text-xs text-muted-foreground">از </span>}
                <span className="font-black sm:text-lg">{formatNumber(price)}</span>{' '}
                <span className="text-xs text-muted-foreground">تومان</span>
              </>
            )
          )}
        </div>
        <div className="flex h-5 items-center gap-1.5">
          {!outOfStock && compareAt ? (
            <>
              <span className="text-xs text-muted-foreground line-through">
                {formatNumber(compareAt)}
              </span>
              {discount > 0 && <DiscountBadge percent={discount} />}
            </>
          ) : null}
        </div>

        {siteConfig.features.vehicles && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Icon name="car" size={16} />
            {product.fitment?.universal
              ? 'مناسب همهٔ خودروها'
              : fitCount
                ? `سازگار با ${toPersianDigits(fitCount)} مدل خودرو`
                : 'سازگاری ثبت نشده'}
          </p>
        )}
      </div>
    </Link>
  )
}

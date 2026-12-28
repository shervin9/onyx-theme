import type { Product } from '@/payload-types'
import type { ProductReviews } from '@onyx/sdk'

import { AddToCart } from '@/components/Cart/AddToCart'
import { originalityLabels } from '@onyx/core/shared'
import { toPersianDigits } from '@onyx/core/persian'
import Link from 'next/link'
import React from 'react'

import { FitCheck } from './FitCheck'
import { InstalmentNote } from './InstalmentNote'
import { PriceBlock } from './PriceBlock'
import { RatingLink } from './ProductReviews'
import { StockIndicator } from './StockIndicator'
import { VariantSelector } from './VariantSelector'
import { siteConfig } from '@/site.config'

/** شرایطی که واقعاً برای همین کالا ثبت شده؛ وعدهٔ ثابت در کد نمی‌نویسیم */
const termsFor = (product: Product, returnDays?: null | number) =>
  [
    product.originality && ['اصالت', originalityLabels[product.originality], null],
    product.warranty && ['گارانتی', product.warranty, null],
    ['ارسال', product.deliveryTime || 'هزینه و زمان، پیش از پرداخت', '/shipping'],
    returnDays && ['بازگشت کالا', `تا ${toPersianDigits(returnDays)} روز پس از تحویل`, '/returns'],
  ].filter(Boolean) as [string, string, null | string][]

/** ستون اطلاعات و خرید محصول — برند، عنوان، قیمت، سازگاری، تنوع، خرید، شرایط. */
export const ProductInfo = ({
  instalment,
  product,
  returnDays,
  reviews,
}: {
  /** فروشگاه درگاه قسطی دارد */
  instalment: boolean
  product: Product
  returnDays?: null | number
  reviews: null | ProductReviews
}) => {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        {(product.manufacturer || product.sku) && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {product.manufacturer && (
              <span className="font-bold text-foreground">{product.manufacturer}</span>
            )}
            {product.sku && (
              <span>
                کد کالا: <span className="ltr-nums select-all">{product.sku}</span>
              </span>
            )}
          </p>
        )}

        <h1 className="text-balance text-[1.375rem] font-black leading-9 lg:text-[1.75rem] lg:leading-[2.6rem]">
          {product.title}
        </h1>

        <RatingLink reviews={reviews} />
      </div>

      <PriceBlock />

      {instalment && <InstalmentNote />}

      {siteConfig.features.vehicles && <FitCheck fitment={product.fitment} />}

      <VariantSelector />

      <StockIndicator />

      <div className="hidden flex-col gap-2.5 lg:flex">
        <AddToCart />
      </div>

      <dl className="border-t text-sm">
        {product.installable && (
          <div className="flex gap-4 border-b py-3">
            <dt className="w-24 shrink-0 text-muted-foreground">نصب</dt>
            <dd>نصب در محل</dd>
          </div>
        )}
        {termsFor(product, returnDays).map(([label, value, href]) => (
          <div className="flex gap-4 border-b py-3" key={label}>
            <dt className="w-24 shrink-0 text-muted-foreground">{label}</dt>
            <dd className="min-w-0">
              {href ? (
                <Link className="underline decoration-border underline-offset-4 hover:decoration-current" href={href}>
                  {value}
                </Link>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>

      <p className="text-sm text-muted-foreground">
        پیش از خرید سؤالی دارید؟{' '}
        <Link className="font-bold text-foreground underline decoration-border underline-offset-4 hover:decoration-current" href="/contact">
          از ما بپرسید
        </Link>
      </p>
    </div>
  )
}

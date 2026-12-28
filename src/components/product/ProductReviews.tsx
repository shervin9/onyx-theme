import type { ProductReviews as Reviews } from '@onyx/sdk'

import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { Rating } from '@kashi-ui/react'
import React from 'react'

import { ReviewForm } from './ReviewForm'
import { ReviewList } from './ReviewList'

export const REVIEWS_ID = 'pdp-reviews'

/** میانگین زیر عنوان محصول؛ با لمس به بخش نظرها می‌رود. بدون نظر چیزی نشان نمی‌دهد */
export const RatingLink = ({ reviews }: { reviews: null | Reviews }) =>
  reviews?.count ? (
    <a
      className="flex min-h-6 w-fit items-center gap-1.5 text-sm hover:text-brand-text"
      href={`#${REVIEWS_ID}`}
    >
      <Icon className="text-(--k-zafaran-400)" name="star" size={18} variant="bold" />
      <span className="font-bold">{toPersianDigits(reviews.average).replace('.', '٫')}</span>
      <span className="text-muted-foreground">از {toPersianDigits(reviews.count)} نظر</span>
    </a>
  ) : null

/** نظر خریداران؛ متن‌ها در HTML سرور است و فقط فرم و «بیشتر» در مرورگر */
export const ProductReviews = ({
  productId,
  productTitle,
  reviews,
}: {
  productId: number
  productTitle: string
  reviews: null | Reviews
}) => {
  // موتور قدیمی‌تر یا خطای موقت: صفحهٔ محصول بدون این بخش کامل است
  if (!reviews) return null
  return (
    <section
      aria-labelledby={`${REVIEWS_ID}-h`}
      className="scroll-mt-28 border-t py-6 lg:scroll-mt-40 lg:py-8"
      id={REVIEWS_ID}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-lg font-black" id={`${REVIEWS_ID}-h`}>
          نظر خریداران
        </h2>
        {reviews.count > 0 && (
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Rating readOnly showValue size="sm" value={reviews.average} />
            {toPersianDigits(reviews.count)} نظر
          </span>
        )}
      </div>
      {reviews.count > 0 ? (
        <ReviewList initial={reviews} productId={productId} />
      ) : (
        <p className="text-sm leading-7 text-muted-foreground">
          هنوز نظری ثبت نشده است. خریداران این کالا پس از ارسال سفارش می‌توانند نظر بدهند.
        </p>
      )}
      <div className="mt-5 empty:hidden">
        <ReviewForm productId={productId} productTitle={productTitle} />
      </div>
    </section>
  )
}

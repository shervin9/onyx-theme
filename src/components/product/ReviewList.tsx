'use client'

import type { ProductReviews, Review } from '@onyx/sdk'

import { useSite } from '@/providers/Site'
import { formatDateTime } from '@/utilities/formatDateTime'
import { apiFetch } from '@onyx/core/shared'
import { Button, Rating } from '@kashi-ui/react'
import React, { useState } from 'react'
import { toast } from 'sonner'

const Item = ({ review, storeName }: { review: Review; storeName: string }) => (
  <li className="py-5 first:pt-0 last:pb-0">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="text-sm font-bold">{review.author}</span>
      <Rating readOnly size="sm" value={review.rating} />
      <time className="ms-auto text-xs text-muted-foreground" dateTime={review.createdAt}>
        {formatDateTime({ date: review.createdAt })}
      </time>
    </div>
    {review.body && (
      <p className="mt-2 whitespace-pre-line text-sm leading-7 [overflow-wrap:anywhere]">{review.body}</p>
    )}
    {review.reply && (
      <div className="mt-3 rounded-2xl bg-muted/70 px-4 py-3 text-sm leading-7">
        <p className="font-bold">پاسخ {storeName}</p>
        <p className="whitespace-pre-line [overflow-wrap:anywhere]">{review.reply}</p>
      </div>
    )}
  </li>
)

/** نظرهای صفحهٔ اول از سرور می‌آید (برای گوگل هم)؛ بقیه با لمس دکمه */
export const ReviewList = ({ initial, productId }: { initial: ProductReviews; productId: number }) => {
  const { name } = useSite()
  const [more, setMore] = useState<Review[]>([])
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setBusy(true)
    try {
      const next = await apiFetch<ProductReviews>(`/api/reviews/product/${productId}?page=${page + 1}`)
      setMore((list) => [...list, ...next.docs])
      setPage(page + 1)
    } catch {
      toast.error('نظرهای بیشتر دریافت نشد؛ دوباره تلاش کنید.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <ul className="divide-y">
        {[...initial.docs, ...more].map((review) => (
          <Item key={review.id} review={review} storeName={name} />
        ))}
      </ul>
      {page < initial.totalPages && (
        <Button block className="mt-5" loading={busy} onClick={() => void load()} size="lg" variant="secondary">
          نظرهای بیشتر
        </Button>
      )}
    </>
  )
}

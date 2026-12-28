'use client'

import type { MyReview } from '@onyx/sdk'

import { KASHI_FIELD_RING } from '@/components/account/ui'
import { ResponsiveDialog } from '@/components/account/ResponsiveDialog'
import { Icon } from '@/components/icons/Icon'
import { useAuth } from '@/providers/Auth'
import { ApiError, apiFetch, REVIEW_MAX_LENGTH } from '@onyx/core/shared'
import { Button, Input, Rating, Textarea } from '@kashi-ui/react'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'

const LABELS = ['', 'خیلی بد', 'بد', 'معمولی', 'خوب', 'عالی']

/** دکمه و فرم نظر؛ فقط برای خریدار کالا دیده می‌شود (GET /api/reviews/mine) */
export const ReviewForm = ({ productId, productTitle }: { productId: number; productTitle: string }) => {
  const { user } = useAuth()
  const [mine, setMine] = useState<MyReview>()
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [body, setBody] = useState('')
  const [author, setAuthor] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  const userId = user?.id
  useEffect(() => {
    if (!userId) return
    let active = true
    apiFetch<MyReview>(`/api/reviews/mine?product=${productId}`)
      .then((data) => active && setMine(data))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [productId, userId])

  if (!user || !mine?.canReview) return null

  const start = () => {
    setRating(mine.review?.rating ?? 0)
    setBody(mine.review?.body ?? '')
    setAuthor(mine.review?.author ?? user.name ?? '')
    setError(undefined)
    setOpen(true)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!rating) return setError('امتیاز را انتخاب کنید.')
    setBusy(true)
    setError(undefined)
    try {
      await apiFetch('/api/reviews/submit', { body: { author, body, product: productId, rating } })
      setMine({ canReview: true, review: { author, body, rating, status: 'pending' } })
      setOpen(false)
      toast.success('ممنون از نظرتان. پس از تأیید فروشگاه نمایش داده می‌شود.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'خطایی رخ داد؛ دوباره تلاش کنید.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          iconStart={<Icon name="edit" size={18} />}
          onClick={start}
          size="md"
          type="button"
          variant={mine.review ? 'secondary' : 'primary'}
        >
          {mine.review ? 'ویرایش نظر شما' : 'نوشتن نظر'}
        </Button>
        {mine.review?.status === 'pending' && (
          <span className="text-sm text-muted-foreground">نظر شما در انتظار تأیید است.</span>
        )}
      </div>
      <ResponsiveDialog description={productTitle} onOpenChange={setOpen} open={open} title="نظر شما">
        <form className={`flex flex-col gap-5 pb-safe ${KASHI_FIELD_RING}`} onSubmit={submit}>
          <div className="flex min-h-10 items-center gap-3">
            <Rating
              label="امتیاز شما"
              onChange={(value) => {
                setRating(value)
                setError(undefined)
              }}
              size="lg"
              value={rating}
            />
            <span className="text-sm font-bold">{LABELS[rating]}</span>
          </div>
          <Textarea
            autoResize
            label="متن نظر"
            maxLength={REVIEW_MAX_LENGTH}
            onChange={(e) => setBody(e.target.value)}
            optional
            placeholder="از کیفیت و تجربهٔ استفاده بنویسید"
            rows={4}
            value={body}
          />
          <Input
            hint="همین نام کنار نظر دیده می‌شود."
            label="نام نمایشی"
            maxLength={60}
            onChange={(e) => setAuthor(e.target.value)}
            optional
            size="lg"
            value={author}
          />
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button block loading={busy} size="lg" type="submit" variant="primary">
            ثبت نظر
          </Button>
        </form>
      </ResponsiveDialog>
    </>
  )
}

'use client'

import { Icon } from '@/components/icons/Icon'
import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { toPersianDigits } from '@onyx/core/persian'
import { useSite } from '@/providers/Site'
import { formatDateTime } from '@/utilities/formatDateTime'
import { Button, Input, MobileInput } from '@kashi-ui/react'
import Link from 'next/link'
import React, { useState } from 'react'

import { type FoundOrder, findOrder } from './findOrder'

type Props = {
  initialMobile?: string
}

/** پیگیری سفارش مهمان با شمارهٔ سفارش و موبایل. */
export const FindOrderForm: React.FC<Props> = ({ initialMobile = '' }) => {
  const { sms } = useSite()
  const [orderID, setOrderID] = useState('')
  const [mobile, setMobile] = useState(initialMobile)
  const [mobileValid, setMobileValid] = useState(Boolean(initialMobile))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const [order, setOrder] = useState<FoundOrder>()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderID.trim() || !mobileValid || busy) return
    setBusy(true)
    setError(undefined)
    setOrder(undefined)
    try {
      const res = await findOrder({ mobile, orderID })
      if (res.order) setOrder(res.order)
      else setError(res.error)
    } catch {
      setError('مشکلی پیش آمد. لطفاً دوباره تلاش کنید.')
    }
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <Input
          autoFocus
          inputMode="numeric"
          label="شمارهٔ سفارش"
          onChange={(e) => setOrderID(e.target.value)}
          placeholder="مثلاً ۱۲۰"
          size="lg"
          value={orderID}
        />
        <MobileInput
          label="شمارهٔ موبایل ثبت‌شده در سفارش"
          onValueChange={(value, valid) => {
            setMobile(value)
            setMobileValid(valid)
          }}
          size="lg"
          value={mobile}
        />
        {error && (
          <p className="text-sm font-medium text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button
          block
          disabled={!orderID.trim() || !mobileValid}
          loading={busy}
          size="lg"
          type="submit"
          variant="primary"
        >
          پیگیری سفارش
        </Button>
      </form>

      {order && (
        <div className="rounded-2xl bg-brand-soft/50 p-4 ring-1 ring-brand/15">
          <div className="flex items-center justify-between gap-3">
            <p className="font-black">سفارش {toPersianDigits(`#${order.id}`)}</p>
            <OrderStatus status={order.status} />
          </div>
          <dl className="mt-3 divide-y divide-border/60 text-sm">
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-muted-foreground">تاریخ ثبت</dt>
              <dd className="font-bold">{formatDateTime({ date: order.createdAt })}</dd>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-muted-foreground">تعداد کالا</dt>
              <dd className="font-bold">{toPersianDigits(order.itemCount)}</dd>
            </div>
            {order.amount !== null && (
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-muted-foreground">مبلغ کل</dt>
                <dd className="font-bold">
                  <Price as="span" amount={order.amount} />
                </dd>
              </div>
            )}
            {order.trackingCode && (
              <div className="flex justify-between gap-3 py-2.5">
                <dt className="text-muted-foreground">کد رهگیری مرسوله</dt>
                <dd className="ltr-nums font-bold">{order.trackingCode}</dd>
              </div>
            )}
          </dl>
          {sms && (
            <Link
              className="mt-2 flex min-h-11 items-center justify-center gap-1.5 text-sm font-bold text-brand-text"
              href={`/login?redirect=${encodeURIComponent(`/orders/${order.id}`)}`}
            >
              ورود برای دیدن جزئیات کامل
              <Icon name="chevron-left" size={16} />
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

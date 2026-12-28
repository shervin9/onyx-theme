import type { OrderReturn, OrderReturns } from '@onyx/sdk'

import { Price } from '@/components/Price'
import { formatDateTime } from '@/utilities/formatDateTime'
import { toPersianDigits } from '@onyx/core/persian'
import { Badge, type BadgeTone } from '@kashi-ui/react'
import React from 'react'

import { CancelReturn, ReturnForm } from './ReturnForm'
import { Panel } from './ui'

const STATUS: Record<OrderReturn['status'], { label: string; tone: BadgeTone }> = {
  approved: { label: 'تأیید شد؛ کالا را بفرستید', tone: 'brand' },
  cancelled: { label: 'لغو کردید', tone: 'neutral' },
  received: { label: 'کالا رسید؛ در انتظار برگشت پول', tone: 'brand' },
  refunded: { label: 'پول برگشت داده شد', tone: 'success' },
  rejected: { label: 'رد شد', tone: 'error' },
  requested: { label: 'در انتظار بررسی', tone: 'neutral' },
}

/** مرجوعی در صفحهٔ سفارش: وضعیت درخواست‌ها و دکمهٔ درخواست تازه تا پایان مهلت */
export const ReturnPanel = ({
  accessToken,
  info,
  orderId,
}: {
  accessToken: string
  info: null | OrderReturns
  orderId: number
}) => {
  if (!info || (!info.lines.length && !info.returns.length)) return null
  return (
    <Panel title="مرجوعی">
      {info.returns.length > 0 && (
        <ul className="divide-y">
          {info.returns.map((r) => (
            <li className="flex flex-col gap-2 py-4 text-sm first:pt-0 last:pb-0" key={r.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge dot tone={STATUS[r.status].tone}>
                  {STATUS[r.status].label}
                </Badge>
                <time className="text-xs text-muted-foreground" dateTime={r.createdAt}>
                  {formatDateTime({ date: r.createdAt })}
                </time>
              </div>
              <p className="leading-7">
                {r.items.map((i) => `${toPersianDigits(i.quantity)} عدد ${i.title}`).join('، ')}
              </p>
              {r.reply && (
                <p className="whitespace-pre-line rounded-2xl bg-muted/70 px-4 py-3 leading-7 [overflow-wrap:anywhere]">
                  {r.reply}
                </p>
              )}
              {r.refundAmount !== null && (
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Price as="span" className="font-black" amount={r.refundAmount} />
                  {r.refundRef && (
                    <span className="text-muted-foreground">
                      کد پیگیری: <span className="ltr-nums">{r.refundRef}</span>
                    </span>
                  )}
                </p>
              )}
              {r.status === 'requested' && (
                <div>
                  <CancelReturn accessToken={accessToken} id={r.id} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {info.lines.length > 0 && info.deadline && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 first:mt-0">
          <p className="text-sm text-muted-foreground">تا {formatDateTime({ date: info.deadline })} فرصت دارید.</p>
          <ReturnForm accessToken={accessToken} lines={info.lines} orderId={orderId} refundVia={info.refundVia} />
        </div>
      )}
    </Panel>
  )
}

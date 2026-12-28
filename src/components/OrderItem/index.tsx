import type { Order } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { OrderThumbs } from '@/components/account/OrderThumbs'
import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { toPersianDigits } from '@onyx/core/persian'
import { formatDateTime } from '@/utilities/formatDateTime'
import Link from 'next/link'

type Props = {
  order: Order
}

/** کارت یک سفارش در فهرست: شمارهٔ سفارش، تاریخ شمسی، وضعیت، تصویر اقلام و مبلغ کل. */
export const OrderItem: React.FC<Props> = ({ order }) => {
  const count = order.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) ?? 0

  return (
    <Link
      className="group block rounded-2xl bg-card p-4 shadow-card ring-1 ring-border/60 transition-shadow hover:shadow-md sm:p-5"
      href={`/orders/${order.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] font-black">سفارش {toPersianDigits(`#${order.id}`)}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            <time dateTime={order.createdAt}>
              {formatDateTime({ date: order.createdAt })}
            </time>
          </p>
        </div>
        <OrderStatus status={order.status ?? null} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
        <OrderThumbs items={order.items} max={3} />
        <div className="flex shrink-0 items-center gap-2">
          <div className="text-end">
            <p className="text-xs text-muted-foreground">{toPersianDigits(count)} کالا</p>
            {typeof order.amount === 'number' && (
              <Price as="span" className="text-sm font-black" amount={order.amount} />
            )}
          </div>
          <Icon
            className="text-muted-foreground transition-transform group-hover:-translate-x-0.5"
            name="chevron-left"
            size={18}
          />
        </div>
      </div>
    </Link>
  )
}

import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { LinkButton } from '@/components/account/LinkButton'
import { requireUser } from '@/components/account/server'
import { EmptyState, PageTitle } from '@/components/account/ui'
import { OrderItem } from '@/components/OrderItem'
import { toPersianDigits } from '@onyx/core/persian'

export default async function Orders() {
  const { onyx, user } = await requireUser('/orders')

  let orders: Order[] = []
  try {
    const result = await onyx.data.find<Order>('orders', {
      depth: 2,
      limit: 50,
      sort: '-createdAt',
      where: { customer: { equals: user.id } },
    })
    orders = result.docs
  } catch (error) {
    console.error('Failed to load orders', error)
  }

  return (
    <div>
      <PageTitle sub={orders.length ? `${toPersianDigits(orders.length)} سفارش` : undefined}>
        سفارش‌ها
      </PageTitle>

      {orders.length === 0 ? (
        <div className="surface">
          <EmptyState
            action={
              <LinkButton href="/shop" size="lg" variant="primary">
                شروع خرید
              </LinkButton>
            }
            icon="receipt"
            text="سفارش‌هایی که ثبت می‌کنید اینجا نمایش داده می‌شود."
            title="هنوز سفارشی ثبت نکرده‌اید"
          />
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderItem order={order} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export const metadata: Metadata = {
  description: 'سفارش‌های شما.',
  robots: { index: false },
  title: 'سفارش‌ها',
}

import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { LinkButton } from '@/components/account/LinkButton'
import { requireUser } from '@/components/account/server'
import { EmptyState, PageTitle } from '@/components/account/ui'
import { OrderItem } from '@/components/OrderItem'
import { toPersianDigits } from '@onyx/core/persian'

const PAGE_SIZE = 50

export default async function Orders({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.min(Math.max(Math.trunc(Number((await searchParams).page)) || 1, 1), 20)
  const { onyx, user } = await requireUser('/orders')

  // خطا به error.tsx می‌رود؛ «سفارشی ندارید» فقط وقتی گفته می‌شود که واقعاً نیست
  const { docs: orders, totalDocs } = await onyx.data.find<Order>('orders', {
    depth: 2,
    limit: PAGE_SIZE * page,
    sort: '-createdAt',
    where: { customer: { equals: user.id } },
  })

  return (
    <div>
      <PageTitle sub={totalDocs ? `${toPersianDigits(totalDocs)} سفارش` : undefined}>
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
      {orders.length < totalDocs && (
        <div className="flex justify-center pt-4">
          <LinkButton href={`/orders?page=${page + 1}`} size="lg" variant="secondary">
            سفارش‌های قدیمی‌تر
          </LinkButton>
        </div>
      )}
    </div>
  )
}

export const metadata: Metadata = {
  description: 'سفارش‌های شما.',
  robots: { index: false },
  title: 'سفارش‌ها',
}

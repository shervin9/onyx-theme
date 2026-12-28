import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { LinkButton } from '@/components/account/LinkButton'
import { OrderLines } from '@/components/account/OrderLines'
import { ReturnPanel } from '@/components/account/ReturnPanel'
import { Panel } from '@/components/account/ui'
import { SuccessCelebration } from '@/components/banners/SuccessCelebration'
import { Icon } from '@/components/icons/Icon'
import { OrderStatus } from '@/components/OrderStatus'
import { Price } from '@/components/Price'
import { toPersianDigits } from '@onyx/core/persian'
import { getSite } from '@/lib/site'
import { formatDateTime } from '@/utilities/formatDateTime'
import { Alert } from '@kashi-ui/react'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getOptionalUser, loginUrl } from '@/components/account/server'
import { relationId } from '@onyx/core/shared'
import { BankTransferReceipt } from '@/components/account/BankTransferReceipt'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{
    accessToken?: string
    email?: string
    paid?: string
    placed?: string
    receipt?: string
  }>
}

const Row = ({ children, label }: { children: React.ReactNode; label: string }) => (
  <div className="flex items-center justify-between gap-4 py-3 text-sm first:pt-0 last:pb-0">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="min-w-0 text-end font-bold">{children}</dd>
  </div>
)

export default async function OrderPage({ params, searchParams }: PageProps) {
  const { onyx, user } = await getOptionalUser()

  const { sms } = await getSite()
  const { id } = await params
  const { accessToken = '', email = '', paid, placed, receipt } = await searchParams

  // مهمان بدون لینک دسترسی: اول باید وارد شود
  if (!user && !accessToken) redirect(sms ? loginUrl(`/orders/${id}`) : '/find-order')

  let order: Order | null = null

  try {
    const orderResult = user
      ? (
          await onyx.data.find<Order>('orders', {
            depth: 2,
            limit: 1,
            where: { and: [{ id: { equals: id } }, { customer: { equals: user.id } }] },
          })
        ).docs[0]
      : await onyx
          .request<Order>('GET', `/storefront/orders/${encodeURIComponent(id)}/guest`, {
            query: { accessToken, email },
          })
          .catch(() => undefined)

    const canAccessAsGuest =
      !user &&
      email &&
      accessToken &&
      orderResult?.customerEmail &&
      orderResult.customerEmail === email
    const canAccessAsUser =
      user && orderResult?.customer && relationId(orderResult.customer) === user.id

    if (orderResult && (canAccessAsGuest || canAccessAsUser)) order = orderResult
  } catch (error) {
    console.error('Failed to load order', error)
  }

  if (!order) notFound()

  // خطای این بخش (یا موتور قدیمی‌تر) صفحهٔ سفارش را خراب نمی‌کند
  const returns =
    order.status === 'completed' || order.status === 'refunded'
      ? await onyx.returns.get(order.id, user ? undefined : accessToken).catch(() => null)
      : null

  const justPaid = paid === '1' && order.status === 'processing'
  const shipping = order.shippingAddress
  // تازه ثبت‌شده با واریز دستی (برگشت از مرحلهٔ پرداخت)
  const justPlaced = placed === '1' && Boolean(order.bankTransfer?.reviewStatus)

  return (
    <div className="flex flex-col gap-4">
      {user && (
        <Link
          className="hidden min-h-9 w-fit items-center gap-1 text-sm font-bold text-brand-text lg:flex"
          href="/orders"
        >
          <Icon name="arrow-right" size={16} />
          همهٔ سفارش‌ها
        </Link>
      )}

      {justPaid && <SuccessCelebration />}
      {justPaid && (
        <Alert
          icon={<Icon name="success" size={22} variant="bold" />}
          title="پرداخت با موفقیت انجام شد"
          tinted
          tone="success"
        >
          سفارش شما ثبت شد و به‌زودی برای شما پردازش می‌شود. جزئیات را در همین صفحه پیگیری کنید.
        </Alert>
      )}

      {justPlaced && (
        <Alert
          icon={<Icon name="success" size={22} variant="bold" />}
          title={`سفارش ${toPersianDigits(`#${order.id}`)} ثبت شد`}
          tinted
          tone={receipt === 'failed' ? 'warning' : 'success'}
        >
          {receipt === 'sent'
            ? 'رسید شما هم دریافت شد. پس از تطبیق واریز، سفارش پردازش و نتیجه ' +
              (sms ? 'پیامک می‌شود.' : 'در همین صفحه دیده می‌شود.')
            : receipt === 'failed'
              ? 'سفارش ثبت شد اما ارسال رسید ناموفق بود. لطفاً رسید را از فرم پایین دوباره بفرستید.'
              : 'کالاها برایتان رزرو شد. مبلغ را واریز کنید و رسید را از فرم پایین بفرستید.'}
          {!user &&
            (sms
              ? ' لینک این صفحه را نگه دارید یا بعداً با همین شمارهٔ موبایل وارد شوید.'
              : ' لینک این صفحه یا شمارهٔ سفارش را نگه دارید؛ در «پیگیری سفارش» به کارتان می‌آید.')}
        </Alert>
      )}

      {order.bankTransfer?.reviewStatus && (
        <BankTransferReceipt
          accessToken={accessToken}
          order={{
            id: order.id,
            amount: order.amount,
            status: order.status,
            bankTransfer: {
              reviewStatus: order.bankTransfer.reviewStatus,
              destination: order.bankTransfer.destination,
              reviewNote: order.bankTransfer.reviewNote,
              trackingCode: order.bankTransfer.trackingCode,
            },
          }}
        />
      )}

      <Panel
        action={<OrderStatus status={order.status ?? null} />}
        title={`سفارش ${toPersianDigits(`#${order.id}`)}`}
      >
        <dl className="divide-y">
          <Row label="تاریخ ثبت">
            <time dateTime={order.createdAt}>{formatDateTime({ date: order.createdAt })}</time>
          </Row>
          {order.paymentRefId && (
            <Row label="کد پیگیری پرداخت">
              <span className="ltr-nums">{order.paymentRefId}</span>
            </Row>
          )}
          {order.trackingCode && (
            <Row label="کد رهگیری مرسوله">
              <span className="ltr-nums">{order.trackingCode}</span>
            </Row>
          )}
          {typeof order.shippingCost === 'number' && (
            <Row label="هزینهٔ ارسال">
              {order.shippingCost === 0 ? (
                'رایگان'
              ) : (
                <Price as="span" amount={order.shippingCost} />
              )}
            </Row>
          )}
          {typeof order.amount === 'number' && (
            <Row label="مبلغ کل">
              <Price as="span" className="text-base font-black" amount={order.amount} />
            </Row>
          )}
        </dl>
      </Panel>

      <Panel title="اقلام سفارش">
        <OrderLines items={order.items} reviewable={Boolean(user) && order.status === 'completed'} />
      </Panel>

      <ReturnPanel accessToken={user ? '' : accessToken} info={returns} orderId={order.id} />

      {shipping && (
        <Panel title="آدرس تحویل">
          <div className="flex gap-3 text-sm leading-7">
            <Icon
              className="mt-1 shrink-0 text-brand-text"
              name="map-pin"
              size={22}
            />
            <div>
              <p className="font-bold">
                {[shipping.firstName, shipping.lastName].filter(Boolean).join(' ')}
              </p>
              <p className="text-muted-foreground">
                {[shipping.state, shipping.city, shipping.addressLine1, shipping.addressLine2]
                  .filter(Boolean)
                  .join('، ')}
              </p>
              <p className="text-muted-foreground">
                {shipping.postalCode && (
                  <>
                    کد پستی:{' '}
                    <span className="ltr-nums">{toPersianDigits(shipping.postalCode)}</span>
                  </>
                )}
                {shipping.phone && (
                  <>
                    {shipping.postalCode ? ' · ' : ''}موبایل:{' '}
                    <span className="ltr-nums">{toPersianDigits(shipping.phone)}</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </Panel>
      )}

      {!user && sms && (
        <Panel>
          <p className="text-sm leading-7 text-muted-foreground">
            برای پیگیری همهٔ سفارش‌هایتان با شمارهٔ موبایل وارد شوید؛ سفارش‌های قبلی شما به حساب
            اضافه می‌شود.
          </p>
          <LinkButton
            block
            className="mt-3"
            href={`/login?redirect=${encodeURIComponent(`/orders/${id}`)}`}
            size="lg"
            variant="primary"
          >
            ورود با موبایل
          </LinkButton>
        </Panel>
      )}

      {user && (
        <div className="flex justify-center pt-2 lg:justify-start">
          <LinkButton href="/shop" size="lg" variant="secondary">
            ادامهٔ خرید
          </LinkButton>
        </div>
      )}
    </div>
  )
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params

  return {
    description: `جزئیات سفارش ${id}.`,
    robots: { index: false },
    title: `سفارش ${toPersianDigits(id)}`,
  }
}

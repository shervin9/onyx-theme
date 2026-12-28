import type { Order } from '@/payload-types'
import type { Metadata } from 'next'

import { AccountMenu } from '@/components/account/AccountMenu'
import { GarageCard } from '@/components/account/GaragePanel'
import { MembershipCard } from '@/components/account/MembershipCard'
import { LinkButton } from '@/components/account/LinkButton'
import { loadMyCars, loadReminders } from '@/components/account/reminders/data'
import { RemindersCard } from '@/components/account/reminders/RemindersCard'
import { requireUser } from '@/components/account/server'
import { EmptyState, Panel } from '@/components/account/ui'
import { userSummary } from '@/components/account/userInfo'
import { UserAvatar } from '@/components/account/UserAvatar'
import { Icon } from '@/components/icons/Icon'
import { OrderItem } from '@/components/OrderItem'
import { toPersianDigits } from '@onyx/core/persian'
import Link from 'next/link'
import { siteConfig } from '@/site.config'
import { getSite } from '@/lib/site'

const Tile = ({
  href,
  icon,
  label,
  value,
}: {
  href: string
  icon: string
  label: string
  value: number
}) => (
  <Link
    className="surface flex flex-col items-center gap-1 p-3 text-center transition-colors hover:bg-accent sm:flex-row sm:gap-4 sm:p-5 sm:text-start"
    href={href}
  >
    <span className="shrink-0 text-muted-foreground">
      <Icon name={icon} size={24} />
    </span>
    <span className="min-w-0">
      <span className="block text-xl font-black leading-tight sm:text-2xl">
        {toPersianDigits(value)}
      </span>
      <span className="block text-[11px] leading-5 text-muted-foreground sm:text-sm">{label}</span>
    </span>
  </Link>
)

export default async function AccountPage() {
  const { onyx, user } = await requireUser('/account')
  const { name: storeName } = await getSite()
  const summary = userSummary(user)

  let recent: Order[] = []
  let total = 0
  let processing = 0
  let addresses = 0
  const [cars, reminders] = await Promise.all([
    siteConfig.features.vehicles ? loadMyCars(onyx, user) : [],
    siteConfig.features.vehicles ? loadReminders(onyx, user) : [],
  ])

  try {
    const [recentResult, processingResult, addressCount] = await Promise.all([
      onyx.data.find<Order>('orders', {
        depth: 2,
        limit: 3,
        sort: '-createdAt',
        where: { customer: { equals: user.id } },
      }),
      onyx.data.count('orders', {
        where: { and: [{ customer: { equals: user.id } }, { status: { equals: 'processing' } }] },
      }),
      onyx.data.count('addresses', { where: { customer: { equals: user.id } } }),
    ])
    recent = recentResult.docs
    total = recentResult.totalDocs
    processing = processingResult.totalDocs
    addresses = addressCount.totalDocs
  } catch (error) {
    console.error('Failed to load account dashboard', error)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* موبایل: کارت سرآیند */}
      <section className="surface flex items-center gap-4 p-4 lg:hidden">
        <UserAvatar name={summary.name} size="2xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-black">
            {summary.name ?? `کاربر ${storeName}`}
          </p>
          {summary.mobile && (
            <p className="ltr-nums mt-0.5 text-start text-sm text-muted-foreground">
              {toPersianDigits(summary.mobile)}
            </p>
          )}
        </div>
        <Link
          aria-label="ویرایش اطلاعات حساب"
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-foreground/80"
          href="/account/settings"
        >
          <Icon name="edit" size={20} />
        </Link>
      </section>

      {/* دسکتاپ: خوشامد */}
      <div className="hidden lg:block">
        <h1 className="text-2xl font-black">سلام{summary.name ? `، ${summary.name}` : ''}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          خلاصهٔ حساب و سفارش‌های شما در {storeName}.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Tile href="/orders" icon="receipt" label="تعداد سفارش‌ها" value={total} />
        <Tile href="/orders" icon="timer" label="در حال پردازش" value={processing} />
        <Tile href="/account/addresses" icon="map-pin" label="آدرس‌ها" value={addresses} />
      </div>

      {siteConfig.features.vehicles && <RemindersCard cars={cars} reminders={reminders} />}

      <MembershipCard />

      <AccountMenu />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Panel
          action={
            recent.length > 0 && (
              <Link
                className="flex min-h-9 items-center gap-1 text-sm font-bold text-brand-text"
                href="/orders"
              >
                مشاهدهٔ همه
                <Icon name="chevron-left" size={16} />
              </Link>
            )
          }
          className="hidden lg:block"
          title="سفارش‌های اخیر"
        >
          {recent.length === 0 ? (
            <EmptyState
              action={
                <LinkButton href="/shop" size="lg" variant="primary">
                  شروع خرید
                </LinkButton>
              }
              icon="shopping-bag"
              text="بعد از ثبت اولین سفارش، آن را اینجا پیگیری می‌کنید."
              title="هنوز سفارشی ثبت نکرده‌اید"
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {recent.map((order) => (
                <li key={order.id}>
                  <OrderItem order={order} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {siteConfig.features.vehicles && (
          <Panel className="hidden lg:block" title="خودروی من">
            <GarageCard />
          </Panel>
        )}
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: siteConfig.features.vehicles
    ? 'خلاصهٔ حساب، سفارش‌ها، خودرو و یادآورهای شما.'
    : 'خلاصهٔ حساب، سفارش‌ها و آدرس‌های شما.',
  robots: { index: false },
  title: 'حساب کاربری',
}

'use client'

import { AppBar } from '@/components/AppBar'
import { Icon } from '@/components/icons/Icon'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

import { LogoutButton } from './LogoutButton'
import { ACCOUNT_NAV, accountTitle } from './nav'
import { UserAvatar } from './UserAvatar'
import type { UserSummary } from './userInfo'
import { toPersianDigits } from '@onyx/core/persian'
import { useSite } from '@/providers/Site'

/** سایدبار دسکتاپ: کارت کاربر + ناوبری */
const Sidebar = ({ summary }: { summary: UserSummary }) => {
  const pathname = usePathname()
  const site = useSite()
  return (
    <aside className="surface hidden p-3 lg:sticky lg:top-24 lg:block">
      <div className="flex items-center gap-3 p-3">
        <UserAvatar name={summary.name} size="xl" />
        <div className="min-w-0">
          <p className="truncate font-black">{summary.name ?? `کاربر ${site.name}`}</p>
          {summary.mobile && (
            <p className="ltr-nums mt-0.5 text-start text-xs text-muted-foreground">
              {toPersianDigits(summary.mobile)}
            </p>
          )}
        </div>
      </div>
      <nav aria-label="حساب کاربری" className="mt-1 flex flex-col gap-1 border-t pt-3">
        {ACCOUNT_NAV.map((item) => {
          const active = item.match(pathname)
          return (
            <Link
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors',
                active ? 'bg-brand-soft text-brand-text' : 'text-foreground/80 hover:bg-accent',
              )}
              href={item.href}
              key={item.href}
            >
              <Icon name={item.icon} size={22} variant={active ? 'bold' : 'light'} />
              {item.label}
            </Link>
          )
        })}
        <div className="my-1 border-t" />
        <LogoutButton className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold text-destructive hover:bg-destructive/5 disabled:opacity-60">
          <Icon name="logout" size={22} />
          خروج
        </LogoutButton>
      </nav>
    </aside>
  )
}

/**
 * قاب صفحه‌های حساب: در موبایل AppBar با عنوان هر صفحه، در دسکتاپ سایدبار + محتوا.
 * بدون کاربر (مثل مشاهدهٔ سفارش با لینک دسترسی مهمان) فقط محتوا نمایش داده می‌شود.
 */
export const AccountShell = ({
  children,
  summary,
}: {
  children: React.ReactNode
  summary: UserSummary | null
}) => {
  const pathname = usePathname()

  if (!summary) {
    return (
      <>
        <AppBar fallbackHref="/" title="پیگیری سفارش" />
        <div className="container py-4 lg:py-10">
          <div className="mx-auto max-w-3xl">{children}</div>
        </div>
      </>
    )
  }

  return (
    <>
      <AppBar
        fallbackHref={pathname === '/account' ? '/' : '/account'}
        title={accountTitle(pathname)}
      />
      <div className="container grid gap-6 py-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-8 lg:py-8">
        <Sidebar summary={summary} />
        <div className="min-w-0">{children}</div>
      </div>
    </>
  )
}

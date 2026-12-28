'use client'

import { useCartCount } from '@/components/Cart/cartData'
import { Icon, type AppIconName } from '@/components/icons/Icon'
import { isImmersiveRoute } from '@/lib/routes'
import { useAuth } from '@/providers/Auth'
import { useSite } from '@/providers/Site'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'
import { CountBadge } from '@/components/ui/badges'

type Tab = {
  cart?: boolean
  href: string
  icon: AppIconName
  label: string
  match: (p: string) => boolean
}

/** نوار ناوبری پایین موبایل (۵ تب، الگوی ایران‌اسپورتر)؛ در صفحات اپ‌گونه مخفی است. */
export const BottomNav = () => {
  const pathname = usePathname()
  const count = useCartCount()
  const { user } = useAuth()
  const { sms } = useSite()

  if (isImmersiveRoute(pathname)) return null

  const tabs: Tab[] = [
    { href: '/', icon: 'home', label: 'خانه', match: (p) => p === '/' },
    {
      href: '/categories',
      icon: 'grid',
      label: 'دسته‌بندی',
      match: (p) => p.startsWith('/categories') || p.startsWith('/shop'),
    },
    { href: '/search', icon: 'search', label: 'جستجو', match: (p) => p.startsWith('/search') },
    { cart: true, href: '/cart', icon: 'cart', label: 'سبد خرید', match: (p) => p === '/cart' },
    {
      href: user ? '/account' : sms ? '/login' : '/find-order',
      icon: user || sms ? 'user' : 'receipt',
      label: user ? 'پروفایل' : sms ? 'ورود' : 'پیگیری',
      match: (p) =>
        ['/account', '/orders', '/login', '/create-account', '/find-order'].some((x) => p.startsWith(x)),
    },
  ]

  return (
    <>
      <nav
        aria-label="ناوبری اصلی"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-safe lg:hidden"
      >
        <ul className="mx-auto flex max-w-md items-stretch">
          {tabs.map((tab) => {
            const active = tab.match(pathname)
            return (
              <li className="flex-1" key={tab.href}>
                <Link
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium',
                    active ? 'text-brand-text' : 'text-muted-foreground',
                  )}
                  href={tab.href}
                >
                  <span className="relative">
                    <Icon name={tab.icon} size={24} variant={active ? 'bold' : 'light'} />
                    {tab.cart && <CountBadge className="-top-1.5 -end-2" count={count} size="sm" />}
                  </span>
                  {tab.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <div aria-hidden className="h-16 bg-(--footer) lg:hidden" />
    </>
  )
}

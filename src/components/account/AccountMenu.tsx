'use client'

import { Icon } from '@/components/icons/Icon'
import Link from 'next/link'
import React from 'react'

import { LogoutButton } from './LogoutButton'
import { ACCOUNT_NAV } from './nav'

/** منوی ردیفی موبایل: آیکن، عنوان، فلش (الگوی ProfileShell ایران‌اسپورتر) */
export const AccountMenu = () => (
  <nav aria-label="منوی حساب" className="surface overflow-hidden lg:hidden">
    <ul className="divide-y">
      {ACCOUNT_NAV.filter((item) => item.href !== '/account').map((item) => (
        <li key={item.href}>
          <Link
            className="flex min-h-14 items-center gap-3 px-4 py-2 active:bg-accent"
            href={item.href}
          >
            <span className="shrink-0 text-muted-foreground">
              <Icon name={item.icon} size={22} />
            </span>
            <span className="flex-1 text-[15px] font-bold">{item.label}</span>
            <Icon className="text-muted-foreground" name="chevron-left" size={18} />
          </Link>
        </li>
      ))}
      <li>
        <LogoutButton className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-start active:bg-accent disabled:opacity-60">
          <span className="shrink-0 text-destructive">
            <Icon name="logout" size={22} />
          </span>
          <span className="flex-1 text-[15px] font-bold text-destructive">خروج از حساب</span>
        </LogoutButton>
      </li>
    </ul>
  </nav>
)

'use client'

import { Icon } from '@/components/icons/Icon'
import { BrandLogo } from '@/components/icons/logo'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React from 'react'
import { useSite } from '@/providers/Site'

type Props = {
  /** دکمهٔ «بستن» به‌جای «بازگشت» (برای صفحهٔ محصول) */
  close?: boolean
  /** مسیر جایگزین اگر تاریخچه‌ای برای بازگشت نباشد */
  fallbackHref?: string
  title?: React.ReactNode
  /** دکمه‌های سمت چپ (انتهای ردیف در RTL) */
  actions?: React.ReactNode
  /** در دسکتاپ هم نمایش داده شود (مراحل پرداخت) */
  desktop?: boolean
  className?: string
}

/**
 * نوار بالای صفحه‌های «اپ‌گونه» در موبایل (محصول، سبد، پرداخت، فیلتر):
 * بازگشت/بستن، عنوان، و چند دکمهٔ کمکی.
 */
export const AppBar = ({
  actions,
  className,
  close,
  desktop,
  fallbackHref = '/',
  title,
}: Props) => {
  const router = useRouter()
  const site = useSite()

  const back = () => {
    if (window.history.length > 1) router.back()
    else router.push(fallbackHref)
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-background',
        !desktop && 'lg:hidden',
        className,
      )}
    >
      <div className="container flex h-14 items-center gap-2 lg:h-16">
        <button
          aria-label={close ? 'بستن' : 'بازگشت'}
          className="-ms-2 grid size-11 shrink-0 place-items-center rounded-xl hover:bg-accent"
          onClick={back}
          type="button"
        >
          <Icon name={close ? 'close' : 'arrow-right'} size={22} />
        </button>
        <div className="min-w-0 flex-1 truncate text-[15px] font-bold">{title}</div>
        {desktop && (
          <Link
            aria-label={site.name}
            className="absolute inset-x-0 mx-auto hidden w-fit lg:block"
            href="/"
          >
            <BrandLogo />
          </Link>
        )}
        <div className="flex shrink-0 items-center gap-1">{actions}</div>
      </div>
    </header>
  )
}

/** دکمهٔ آیکون‌دار هم‌اندازه برای اکشن‌های AppBar */
export const AppBarAction = ({
  children,
  href,
  label,
  onClick,
}: {
  children: React.ReactNode
  href?: string
  label: string
  onClick?: () => void
}) => {
  const className = 'relative grid size-11 place-items-center rounded-xl hover:bg-accent'
  return href ? (
    <Link aria-label={label} className={className} href={href}>
      {children}
    </Link>
  ) : (
    <button aria-label={label} className={className} onClick={onClick} type="button">
      {children}
    </button>
  )
}

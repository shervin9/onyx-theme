'use client'

import { useSite } from '@/providers/Site'
import clsx from 'clsx'
import React from 'react'

import { UploadedIcon, UploadedLogo } from './UploadedLogo'

/*
 * لوگوی قالب پایه: بدون فایل تصویری، از نام فروشگاه در site.config ساخته می‌شود.
 * فروشگاه تازه با برند خودش این فایل را با لوگوی واقعی عوض می‌کند (نمونه‌ها: docs/NEW-STORE.md).
 * آیکون‌های اپ و favicon: pnpm brand (scripts/brand/build.mjs).
 */

type SpanProps = Omit<React.ComponentProps<'span'>, 'children'> & { title?: string }

/** نماد: حرف اول نام کوتاه در مربع گرد به رنگ برند */
export function LogoIcon({ className, title, ...props }: SpanProps) {
  const site = useSite()
  if (site.icon) return <UploadedIcon className={clsx('h-6', className)} />
  return (
    <span
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className={clsx(
        'inline-grid aspect-square h-6 place-items-center rounded-[28%] bg-brand text-2xl font-black text-white',
        className,
      )}
      role={title ? 'img' : undefined}
      {...props}
    >
      <span className="text-[0.55em] leading-none">{[...site.shortName][0]}</span>
    </span>
  )
}

/** نشان‌واژه: نام فروشگاه */
export function Wordmark({ className, title, ...props }: SpanProps) {
  const site = useSite()
  if (site.logo) return <UploadedLogo className={clsx('h-6', className)} />
  return (
    <span
      className={clsx('inline-flex h-6 items-center font-black leading-none', className)}
      title={title ?? site.name}
      {...props}
    >
      <span className="text-[0.85em]">{site.name}</span>
    </span>
  )
}

/** لوگوی سربرگ و پانویس: نماد کنار نام و زیر آن شعار */
export function BrandLogo({ className }: { className?: string }) {
  const site = useSite()
  if (site.logo)
    return <UploadedLogo className={clsx('h-9 max-w-40 lg:h-10 lg:max-w-52', className)} />
  return (
    <span className={clsx('inline-flex items-center gap-2 leading-none', className)}>
      <LogoIcon className="h-9 text-[2.25rem] lg:h-10 lg:text-[2.5rem]" />
      <span className="inline-flex flex-col items-start gap-1">
        <Wordmark className="h-[22px] text-[22px] lg:h-[26px] lg:text-[26px]" />
        <span className="text-[10px] font-bold tracking-tight text-muted-foreground">
          {site.tagline}
        </span>
      </span>
    </span>
  )
}

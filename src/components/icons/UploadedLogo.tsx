'use client'

/* eslint-disable @next/next/no-img-element -- لوگوی کوچک؛ SVG هم هست و next/image برایش لازم نیست */
import { useSite } from '@/providers/Site'
import clsx from 'clsx'
import React from 'react'

/**
 * لوگویی که مدیر در «هویت فروشگاه» گذاشته. روی زمینهٔ تیره نسخهٔ تیره‌اش می‌آید؛ اگر نگذاشته باشد همان لوگو
 * سفید یک‌دست می‌شود تا گم نشود.
 */
export function UploadedLogo({ className }: { className?: string }) {
  const { logo, logoDark, name } = useSite()
  if (!logo) return null
  const size = { height: logo.height ?? undefined, width: logo.width ?? undefined }
  return (
    <>
      <img
        {...size}
        alt={name}
        className={clsx('w-auto object-contain', className, logoDark ? 'dark:hidden' : 'dark:brightness-0 dark:invert')}
        src={logo.url}
      />
      {logoDark && (
        <img
          alt=""
          aria-hidden
          className={clsx('hidden w-auto object-contain dark:block', className)}
          loading="lazy"
          src={logoDark.url}
        />
      )}
    </>
  )
}

/** نماد مربعی مدیر (آیکون یا لوگوی مربعی)، وقتی هویت از پنل می‌آید */
export function UploadedIcon({ className }: { className?: string }) {
  const { assets } = useSite()
  return <img alt="" aria-hidden className={clsx('w-auto rounded-[22%]', className)} src={assets.icon192} />
}

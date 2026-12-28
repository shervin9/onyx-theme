'use client'

import type { ShopSetting } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { hasMobileAppBar, isImmersiveRoute } from '@/lib/routes'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

/**
 * نوار باریک اطلاع‌رسانی بالای سایت (از تنظیمات فروشگاه)؛ در صفحات اپ‌گونه مخفی است
 * و در صفحاتی که AppBar موبایل دارند فقط در دسکتاپ دیده می‌شود (بالای AppBar جا نمی‌گیرد).
 */
export const AnnouncementBar = ({
  announcement,
}: {
  announcement?: ShopSetting['announcement']
}) => {
  const pathname = usePathname()
  if (!announcement?.enabled || !announcement.text || isImmersiveRoute(pathname)) return null

  const body = (
    <span className="flex items-center justify-center gap-2">
      {announcement.text}
      {announcement.link && <Icon name="chevron-left" size={16} />}
    </span>
  )

  return (
    <div
      className={cn(
        'bg-hero text-center text-[13px] text-white sm:text-sm',
        hasMobileAppBar(pathname) && 'hidden lg:block',
      )}
    >
      <div className="container py-2.5">
        {announcement.link ? <Link href={announcement.link}>{body}</Link> : body}
      </div>
    </div>
  )
}

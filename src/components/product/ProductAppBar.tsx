'use client'

import { AppBar, AppBarAction } from '@/components/AppBar'
import { useCartCount } from '@/components/Cart/cartData'
import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import React from 'react'
import { toast } from 'sonner'
import { CountBadge } from '@/components/ui/badges'

/** نوار بالای صفحهٔ محصول در موبایل: بستن، عنوان، اشتراک‌گذاری و سبد خرید. */
export const ProductAppBar = ({ title }: { title: string }) => {
  const count = useCartCount()

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // کاربر پنجرهٔ اشتراک را بست
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success('پیوند محصول کپی شد')
    } catch {
      toast.error('کپی پیوند ممکن نشد')
    }
  }

  return (
    <AppBar
      actions={
        <>
          <AppBarAction label="اشتراک‌گذاری" onClick={share}>
            <Icon name="share" size={22} />
          </AppBarAction>
          <AppBarAction
            href="/cart"
            label={count ? `سبد خرید (${toPersianDigits(count)} کالا)` : 'سبد خرید'}
          >
            <Icon name="cart" size={22} />
            <CountBadge className="end-0.5 top-0.5" count={count} tone="brand" />
          </AppBarAction>
        </>
      }
      close
      fallbackHref="/shop"
      title={title}
    />
  )
}

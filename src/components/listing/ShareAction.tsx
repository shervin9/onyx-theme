'use client'

import { AppBarAction } from '@/components/AppBar'
import { Icon } from '@/components/icons/Icon'
import React from 'react'
import { toast } from 'sonner'

/** اشتراک‌گذاری نشانی فعلی (با فیلترها)؛ اگر مرورگر پشتیبانی نکند، لینک کپی می‌شود. */
export const ShareAction = ({ title }: { title: string }) => {
  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // کاربر برگهٔ اشتراک را بست
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success('لینک کپی شد')
    } catch {
      toast.error('کپی لینک ممکن نشد')
    }
  }

  return (
    <AppBarAction label="اشتراک‌گذاری" onClick={share}>
      <Icon name="share" size={22} />
    </AppBarAction>
  )
}

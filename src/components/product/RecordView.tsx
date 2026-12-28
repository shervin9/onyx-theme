'use client'

import { addRecentlyViewed } from '@/lib/recentlyViewed'
import { useEffect } from 'react'

/** این محصول را در «بازدیدهای اخیر» مرورگر ثبت می‌کند. */
export const RecordView = ({ id }: { id: number }) => {
  useEffect(() => {
    addRecentlyViewed(id)
  }, [id])
  return null
}

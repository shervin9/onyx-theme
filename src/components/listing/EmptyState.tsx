'use client'

import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@kashi-ui/react'
import Link from 'next/link'
import React from 'react'

/** حالت خالی فهرست محصولات؛ دکمه‌ها لینک‌اند، پس این بخش کلاینتی است (as={Link} از سرور رد نمی‌شود). */
export const ListingEmpty = ({
  filtered,
  query,
  resetHref,
}: {
  filtered: boolean
  query?: string
  resetHref: string
}) => (
  <EmptyState
    action={
      filtered ? (
        <Button as={Link} href={resetHref} size="lg" variant="primary">
          حذف فیلترها
        </Button>
      ) : (
        <Button as={Link} href="/shop" size="lg" variant="secondary">
          مشاهدهٔ همهٔ محصولات
        </Button>
      )
    }
    className="px-6 py-16"
    text={filtered ? 'فیلترها را کم کنید یا تغییر دهید.' : 'عبارت دیگری را جستجو کنید.'}
    title={query ? `محصولی برای «${query}» پیدا نشد` : 'محصولی با این فیلترها پیدا نشد'}
  />
)

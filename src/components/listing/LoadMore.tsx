'use client'

import { toPersianDigits } from '@onyx/core/persian'
import { Button } from '@kashi-ui/react'
import React from 'react'

import { useListing } from './context'

/** «نمایش محصولات بیشتر»؛ صفحه‌ها در `?page=` انباشته می‌شوند تا بازگشت (Back) همان فهرست را برگرداند. */
export const LoadMore = ({ href, loaded, total }: { href: string; loaded: number; total: number }) => {
  const { navigate, params, pending } = useListing()

  return (
    <div className="flex flex-col items-center gap-3 py-6">
      <p className="text-sm text-muted-foreground">
        {toPersianDigits(loaded)} از {toPersianDigits(total)} محصول
      </p>
      <Button
        // لینک واقعی، تا ربات‌ها هم به محصولات بعدی برسند
        href={href}
        loading={pending}
        onClick={(e: React.MouseEvent) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return
          e.preventDefault()
          navigate({ page: params.page + 1 })
        }}
        size="lg"
        variant="secondary"
      >
        نمایش محصولات بیشتر
      </Button>
    </div>
  )
}

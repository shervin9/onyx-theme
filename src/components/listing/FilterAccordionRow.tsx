'use client'

import { Icon } from '@/components/icons/Icon'
import { cn } from '@/utilities/cn'
import React, { useState } from 'react'

/**
 * یک ردیف بازشوی فیلتر (سایدبار دسکتاپ و پنجرهٔ فیلتر موبایل). مقدار فعال به‌صورت خلاصهٔ آبی
 * کنار عنوان می‌آید تا ردیف بسته هم بگوید چه فیلتری اعمال شده.
 * کنترل‌شده (`open` + `onToggle`) یا خودکار (`defaultOpen`).
 */
export const FilterAccordionRow = ({
  children,
  defaultOpen = false,
  onToggle,
  open,
  summary,
  title,
}: {
  children: React.ReactNode
  defaultOpen?: boolean
  onToggle?: () => void
  open?: boolean
  summary?: string
  title: string
}) => {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isOpen = open ?? ownOpen

  return (
    <div className="border-b last:border-b-0">
      <button
        aria-expanded={isOpen}
        className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-sm font-bold"
        onClick={onToggle ?? (() => setOwnOpen((v) => !v))}
        type="button"
      >
        {title}
        <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
          {summary && (
            <span className="truncate text-xs font-normal text-brand-text">{summary}</span>
          )}
          <Icon
            className={cn('shrink-0 transition-transform', isOpen && 'rotate-180')}
            name="chevron-down"
            size={18}
          />
        </span>
      </button>
      {isOpen && <div className="pb-4">{children}</div>}
    </div>
  )
}

/** ردیفی که لایهٔ دوم (فهرست بلند با جستجو) را باز می‌کند؛ مخصوص پنجرهٔ فیلتر موبایل. */
export const DrillRow = ({
  onClick,
  summary,
  title,
}: {
  onClick: () => void
  summary?: string
  title: string
}) => (
  <button
    className="flex min-h-14 w-full items-center justify-between gap-3 border-b py-3 text-sm font-bold"
    onClick={onClick}
    type="button"
  >
    {title}
    <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
      {summary && <span className="truncate text-xs font-normal text-brand-text">{summary}</span>}
      <Icon className="shrink-0" name="chevron-left" size={18} />
    </span>
  </button>
)

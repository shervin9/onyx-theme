'use client'

import { Icon } from '@/components/icons/Icon'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

/**
 * کارت کد تخفیف کمپین: کد قابل کپی + «اعمال کد» که ?coupon=CODE را به آدرس فعلی اضافه می‌کند
 * (کد در انتظار به‌طور خودکار روی سبد خرید اعمال می‌شود).
 */
export const CouponCard = ({ className, code, note }: { className?: string; code: string; note?: string | null }) => {
  const pathname = usePathname()
  const params = useSearchParams()
  const [copied, setCopied] = useState(false)

  const next = new URLSearchParams(params.toString())
  next.set('coupon', code)
  const applyHref = `${pathname}?${next.toString()}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success('کد تخفیف کپی شد')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('کپی نشد؛ کد را دستی وارد کنید.')
    }
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-2xl bg-card p-4 shadow-card ring-1 ring-border sm:flex-row sm:items-center sm:gap-4',
        className,
      )}
      data-testid="campaign-coupon"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-deal-soft text-deal-text">
          <Icon name="ticket" size={24} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-black">کد تخفیف کمپین</p>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
            {note || 'این کد را هنگام پرداخت وارد کنید یا با یک لمس روی سبدتان اعمال کنید.'}
          </p>
        </div>
      </div>

      <div className="flex items-stretch gap-2">
        <button
          aria-label={`کپی کد ${code}`}
          className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border-2 border-dashed border-deal/50 bg-deal-soft px-3 font-mono text-base font-black tracking-widest text-deal-text transition-colors hover:border-deal sm:flex-none"
          dir="ltr"
          onClick={copy}
          type="button"
        >
          {code}
          <Icon name={copied ? 'check' : 'copy'} size={18} />
        </button>
        <Link
          className="flex h-11 shrink-0 items-center gap-1 rounded-xl bg-deal px-4 text-sm font-bold text-white transition-opacity hover:opacity-90"
          href={applyHref}
          scroll={false}
        >
          اعمال کد
          <Icon name="chevron-left" size={16} />
        </Link>
      </div>
    </div>
  )
}

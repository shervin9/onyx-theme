'use client'

import { Icon } from '@/components/icons/Icon'
import { formatToman } from '@onyx/core/shared'
import { cn } from '@/utilities/cn'
import { Button, Input } from '@kashi-ui/react'
import React, { useId, useState } from 'react'
import { toast } from 'sonner'

import { useCoupon } from './useCoupon'

/** چیپ کد اعمال‌شده با دکمهٔ حذف (×) */
export const CouponChip = ({ className }: { className?: string }) => {
  const { loading, remove, status } = useCoupon()
  if (!status.applied || !status.code) return null
  const ok = status.valid

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div
        className={cn(
          'flex min-h-11 items-center gap-2 rounded-2xl ps-3 text-sm ring-1',
          ok
            ? 'bg-deal-soft text-deal-text ring-deal/30'
            : 'bg-muted text-muted-foreground ring-border',
        )}
      >
        <Icon className="shrink-0" name="discount" size={20} />
        <span className="min-w-0 flex-1 leading-5">
          <span className="font-black tracking-wide" dir="ltr">
            {status.code}
          </span>
          <span className="block truncate text-xs">
            {ok
              ? status.freeShipping
                ? 'ارسال رایگان اعمال شد'
                : `${formatToman(status.discount)} تخفیف اعمال شد`
              : 'فعلاً قابل استفاده نیست'}
          </span>
        </span>
        <button
          aria-label={`حذف کد تخفیف ${status.code}`}
          className="grid size-11 shrink-0 place-items-center rounded-2xl transition-colors hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/10"
          disabled={loading}
          onClick={() => {
            void remove().then((ok) =>
              ok ? toast.success('کد تخفیف حذف شد.') : toast.error('کد تخفیف حذف نشد. دوباره تلاش کنید.'),
            )
          }}
          type="button"
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      {!ok && status.error && (
        <p
          className="flex items-start gap-1.5 text-xs leading-5 text-destructive-foreground"
          role="alert"
        >
          <Icon className="mt-0.5 shrink-0" name="info" size={14} />
          {status.error}
        </p>
      )}
    </div>
  )
}

/**
 * ورود کد تخفیف («کد تخفیف دارید؟»). بعد از اعمال، چیپ کد با دکمهٔ حذف نمایش داده می‌شود.
 * collapsible=false یعنی فرم از ابتدا باز است.
 */
export const CouponBox = ({
  className,
  collapsible = true,
}: {
  className?: string
  collapsible?: boolean
}) => {
  const { apply, loading, status } = useCoupon()
  const [open, setOpen] = useState(!collapsible)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [submitting, setSubmitting] = useState(false)
  const panelId = useId()

  if (status.applied && status.code) return <CouponChip className={className} />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError(undefined)
    const result = await apply(code)
    setSubmitting(false)
    if (result.ok) {
      setCode('')
      toast.success('کد تخفیف اعمال شد.')
    } else setError(result.error)
  }

  return (
    <div className={cn('flex flex-col', className)}>
      {collapsible && (
        <button
          aria-controls={panelId}
          aria-expanded={open}
          className="flex min-h-11 items-center gap-2 text-start text-sm font-bold text-brand-text"
          onClick={() => setOpen((o) => !o)}
          type="button"
        >
          <Icon name="discount" size={20} />
          <span className="flex-1">کد تخفیف دارید؟</span>
          <Icon
            className={cn('transition-transform', open && 'rotate-180')}
            name="chevron-down"
            size={18}
          />
        </button>
      )}
      {open && (
        <form className="flex items-start gap-2 pt-1" id={panelId} noValidate onSubmit={submit}>
          <Input
            aria-label="کد تخفیف"
            autoCapitalize="characters"
            autoComplete="off"
            classNames={{ control: 'uppercase tracking-wide' }}
            dir="auto"
            enterKeyHint="done"
            error={error}
            fieldClassName="min-w-0 flex-1"
            maxLength={32}
            onChange={(e) => {
              setCode(e.target.value)
              setError(undefined)
            }}
            placeholder="کد تخفیف را وارد کنید"
            size="lg"
            spellCheck={false}
            value={code}
          />
          <Button
            className="shrink-0"
            disabled={!code.trim() || (loading && !submitting)}
            loading={submitting}
            size="lg"
            type="submit"
            variant="secondary"
          >
            اعمال
          </Button>
        </form>
      )}
    </div>
  )
}

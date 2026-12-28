'use client'

import { KASHI_FIELD_RING } from '@/components/account/ui'
import { ResponsiveDialog } from '@/components/account/ResponsiveDialog'
import { Icon } from '@/components/icons/Icon'
import { useAuth } from '@/providers/Auth'
import { useSite } from '@/providers/Site'
import { ApiError, apiFetch } from '@onyx/core/shared'
import { Button, MobileInput } from '@kashi-ui/react'
import React, { useState } from 'react'
import { toast } from 'sonner'

import { usePdp } from './context'

/** کالای ناموجود: «موجود شد خبرم کن». کاربر واردشده با یک لمس، مهمان با شمارهٔ موبایل */
export const NotifyMe = () => {
  const { product, variant } = usePdp()
  const { user } = useAuth()
  const { sms } = useSite()
  const [open, setOpen] = useState(false)
  const [mobile, setMobile] = useState('')
  const [valid, setValid] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  /** برای هر تنوع جدا ثبت می‌شود */
  const [done, setDone] = useState<(number | undefined)[]>([])

  const subscribe = async () => {
    if (busy) return
    setBusy(true)
    setError(undefined)
    try {
      await apiFetch('/api/stock-alerts/subscribe', {
        body: { mobile: user?.mobile ? undefined : mobile, product: product.id, variant: variant?.id },
      })
      setDone((list) => [...list, variant?.id])
      setOpen(false)
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'خطایی رخ داد؛ دوباره تلاش کنید.'
      if (open) setError(message)
      else toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  // بدون پیامک نمی‌شود خبر داد؛ قول الکی داده نمی‌شود
  if (!sms)
    return (
      <Button block className="!h-12" disabled size="lg" type="button" variant="secondary">
        ناموجود
      </Button>
    )

  if (done.includes(variant?.id))
    return (
      <p
        className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-success px-4 text-center text-sm font-bold text-success-foreground"
        role="status"
      >
        <Icon name="success" size={20} variant="bold" />
        با موجود شدن، پیامک می‌گیرید
      </p>
    )

  return (
    <>
      <Button
        block
        className="!h-12"
        iconStart={<Icon name="bell" size={20} />}
        loading={busy && !open}
        onClick={() => (user?.mobile ? void subscribe() : setOpen(true))}
        size="lg"
        type="button"
        variant="secondary"
      >
        موجود شد خبرم کن
      </Button>
      <ResponsiveDialog
        description={variant?.title || product.title}
        onOpenChange={setOpen}
        open={open}
        title="موجود شد خبرم کن"
      >
        <form
          className={`pb-safe ${KASHI_FIELD_RING}`}
          onSubmit={(e) => {
            e.preventDefault()
            if (valid) void subscribe()
          }}
        >
          <MobileInput
            autoComplete="tel"
            error={error}
            hint="فقط یک پیامک برای همین کالا می‌فرستیم."
            label="شمارهٔ موبایل"
            onValueChange={(value, ok) => {
              setMobile(value)
              setValid(ok)
              if (error) setError(undefined)
            }}
            size="lg"
          />
          <Button block className="mt-5" disabled={!valid} loading={busy} size="lg" type="submit" variant="primary">
            خبرم کن
          </Button>
        </form>
      </ResponsiveDialog>
    </>
  )
}

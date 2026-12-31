'use client'

import { normalizeCouponCode } from '@onyx/core/shared'
import { useCart } from '@onyx/react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { Suspense, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { readPendingCoupon, useCoupon, writePendingCoupon } from './useCoupon'

/** فقط یک نمونه از این کامپوننت در صفحه کار می‌کند (هدر و قاب پرداخت هر دو آن را دارند). */
let owner: symbol | undefined
/** آخرین تلاش برای اعمال: «کد|وضعیت سبد» تا با هر رندر دوباره درخواست نرود */
let lastAttempt = ''
/** برای هر کد در انتظار فقط یک بار پیام «هنوز شرایط ندارد» نشان داده می‌شود */
let notified = ''

/**
 * پشتیبانی از ‎?coupon=CODE در هر صفحه: کد در localStorage به‌عنوان «در انتظار» ذخیره و
 * به‌محض وجود سبد خرید خودکار اعمال می‌شود. اگر شرط کد (حداقل خرید، کالای مشمول) هنوز برقرار نباشد،
 * کد در انتظار می‌ماند و با تغییر سبد دوباره امتحان می‌شود.
 */
export const CouponAutoApply = () => (
  // useSearchParams بدون Suspense صفحه‌های ایستا را از کش بیرون می‌برد
  <Suspense fallback={null}>
    <AutoApply />
  </Suspense>
)

const AutoApply = () => {
  const pathname = usePathname()
  // «اعمال کد» کمپین فقط پارامتر همین صفحه را عوض می‌کند
  const urlCoupon = useSearchParams().get('coupon')
  const router = useRouter()
  const { apply, loading, status } = useCoupon()
  const self = useRef(Symbol('coupon-auto-apply'))
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const me = self.current
    owner ??= me
    return () => {
      if (owner === me) owner = undefined
    }
  }, [])

  // ذخیرهٔ کد از آدرس صفحه
  useEffect(() => {
    if (owner !== self.current) return
    const params = new URLSearchParams(window.location.search)
    const code = normalizeCouponCode(params.get('coupon'))
    if (!code) return
    lastAttempt = ''
    notified = ''
    if (readPendingCoupon() !== code) {
      writePendingCoupon(code)
      toast.success(`کد تخفیف ${code} ذخیره شد`, {
        description: 'هنگام خرید خودکار روی سبد شما اعمال می‌شود.',
      })
    }
    // پاک کردن پارامتر از نوار آدرس تا با اشتراک‌گذاری/بازگشت تکرار نشود (از طریق روتر تا وضعیت Next هم همگام بماند)
    params.delete('coupon')
    const query = params.toString()
    router.replace(
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
      {
        scroll: false,
      },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, urlCoupon])

  const { cart } = useCart()
  const hasCart = Boolean(cart?.id && cart.items?.length)
  const fingerprint = `${cart?.id ?? ''}|${cart?.subtotal ?? ''}|${cart?.items?.length ?? 0}`

  // اعمال خودکار وقتی سبد وجود دارد
  useEffect(() => {
    if (owner !== self.current || !hasCart || loading) return
    const pending = readPendingCoupon()
    if (!pending) return
    if (status.applied && status.valid && status.code === pending) {
      writePendingCoupon(undefined)
      return
    }
    const attempt = `${pending}|${fingerprint}`
    if (lastAttempt === attempt) return
    lastAttempt = attempt
    void apply(pending).then((result) => {
      if (result.transient) {
        // دوباره در رندر بعدی (با کمی تأخیر) امتحان شود
        window.setTimeout(() => {
          if (lastAttempt === attempt) lastAttempt = ''
          setTick((n) => (n < 5 ? n + 1 : n))
        }, 1500)
      } else if (result.ok) {
        writePendingCoupon(undefined)
        toast.success(`کد تخفیف ${pending} روی سبد شما اعمال شد.`)
      } else if (!result.retryable) {
        writePendingCoupon(undefined)
        toast.error(`کد تخفیف ${pending} اعمال نشد`, { description: result.error })
      } else if (notified !== pending) {
        notified = pending
        toast.info(`کد تخفیف ${pending} ذخیره شده است`, {
          description: `${result.error} با تکمیل سبد خودکار اعمال می‌شود.`,
        })
      }
    })
  }, [
    apply,
    fingerprint,
    hasCart,
    loading,
    pathname,
    status.applied,
    status.code,
    status.valid,
    tick,
    urlCoupon,
  ])

  return null
}

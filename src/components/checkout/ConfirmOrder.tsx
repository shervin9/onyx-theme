'use client'

import { AppBar } from '@/components/AppBar'
import { CHECKOUT_SESSION_KEY } from '@/components/checkout/CheckoutPage'
import { clearCheckoutFlow } from '@/components/checkout/flowState'
import { useResetCartSession } from '@/providers/Ecommerce'
import { Icon } from '@/components/icons/Icon'
import { Button, Spinner } from '@kashi-ui/react'
import { paymentRefusal, useCart, usePayments } from '@onyx/react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

/**
 * مشتری بعد از پرداخت با این پارامترها برمی‌گردد:
 *   زرین‌پال: ?gateway=zarinpal&Authority=...&Status=OK|NOK
 *   زیبال:    ?gateway=zibal&trackId=...&success=1|0
 *   بقیه:     ?gateway=...&reference=...&status=OK|FAILED (برگشت اسنپ‌پی و دیجی‌پی را engine به این شکل درمی‌آورد)
 *   سفارش رایگان با هر درگاهی: ?gateway=...&reference=free-<uuid>&status=OK
 */
const readCallback = (params: URLSearchParams) => {
  const gateway = params.get('gateway') ?? ''
  if (gateway && params.get('reference')) {
    return { gateway, paid: params.get('status') === 'OK', reference: params.get('reference') }
  }
  if (gateway === 'zarinpal') {
    return { gateway, paid: params.get('Status') === 'OK', reference: params.get('Authority') }
  }
  if (gateway === 'zibal') {
    return { gateway, paid: params.get('success') === '1', reference: params.get('trackId') }
  }
  return { gateway, paid: false, reference: null }
}

export const ConfirmOrder: React.FC = () => {
  const { confirmOrder } = usePayments()
  const { cart } = useCart()
  const resetCartSession = useResetCartSession()
  const searchParams = useSearchParams()
  const router = useRouter()
  const callback = readCallback(searchParams)
  // بانک پرداخت را ناموفق اعلام کرده؛ از خود آدرس برگشت مشخص است
  const cancelled = Boolean(callback.reference) && !callback.paid
  const [unconfirmed, setUnconfirmed] = useState(false)
  // سفارش رایگان پولی نگرفته، پس سرور می‌تواند نپذیرد (کد پر شده، کالا تمام شده)
  const [refused, setRefused] = useState<string>()
  // فقط یک بار تأیید شود، حتی اگر کامپوننت دوباره رندر شود
  const isConfirming = useRef(false)

  useEffect(() => {
    if (isConfirming.current) return

    const { gateway, paid, reference } = readCallback(searchParams)

    if (!reference) {
      router.replace('/')
      return
    }
    if (!paid) return
    // تا سبد از حافظهٔ مرورگر بارگذاری نشود نمی‌توان سفارش را تأیید کرد
    if (!cart?.items?.length) return

    isConfirming.current = true

    const session = JSON.parse(sessionStorage.getItem(CHECKOUT_SESSION_KEY) || '{}') as {
      customerEmail?: string
    }

    confirmOrder(gateway, {
      additionalData: {
        reference,
        ...(session.customerEmail ? { customerEmail: session.customerEmail } : {}),
      },
    })
      .then((result) => {
        if (!result || typeof result !== 'object' || !('orderID' in result) || !result.orderID) {
          throw new Error()
        }
        sessionStorage.removeItem(CHECKOUT_SESSION_KEY)
        clearCheckoutFlow()
        resetCartSession()

        const query = new URLSearchParams({ paid: '1' })
        // کاربر واردشده لینک دسترسی لازم ندارد؛ لینک مهمان با بارگذاری کامل باز می‌شود تا به Tag Manager این صفحه نرسد
        if (session.customerEmail && 'accessToken' in result && result.accessToken) {
          query.set('email', session.customerEmail)
          query.set('accessToken', String(result.accessToken))
          window.location.replace(`/orders/${result.orderID}?${query}`)
          return
        }
        router.replace(`/orders/${result.orderID}?${query}`)
      })
      .catch((err) => {
        setRefused(paymentRefusal(err)?.message)
        setUnconfirmed(true)
      })
  }, [cart, resetCartSession, confirmOrder, router, searchParams])

  // سبد در این مرورگر نیست یا سفارش همین حالا خودکار ثبت شده؛ مشتری پشت صفحهٔ انتظار نماند
  const waiting = callback.paid && Boolean(callback.reference) && !unconfirmed
  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => setUnconfirmed(true), 20_000)
    return () => clearTimeout(timer)
  }, [waiting])

  return (
    <>
      <AppBar desktop fallbackHref="/" title={cancelled ? 'پرداخت ناموفق' : refused ? 'سفارش ثبت نشد' : 'تأیید پرداخت'} />
      <div className="container flex min-h-[70vh] items-center justify-center py-10">
        <div className="surface flex w-full max-w-md flex-col items-center gap-4 px-6 py-10 text-center">
          {cancelled ? (
            <>
              <span className="grid size-20 place-items-center rounded-full bg-destructive/10 text-destructive-foreground">
                <Icon name="error" size={44} />
              </span>
              <h1 className="text-xl font-black">پرداخت ناموفق</h1>
              <p className="text-sm leading-7 text-muted-foreground">
                پرداخت انجام نشد یا لغو شد. سبد خرید شما محفوظ است و می‌توانید دوباره پرداخت کنید.
              </p>
              <div className="mt-2 grid w-full grid-cols-2 gap-2">
                <Button as={Link} block href="/checkout/payment" size="lg" variant="primary">
                  تلاش دوباره
                </Button>
                <Button as={Link} block href="/cart" size="lg" variant="secondary">
                  بازگشت به سبد
                </Button>
              </div>
            </>
          ) : refused ? (
            <>
              <span className="grid size-20 place-items-center rounded-full bg-destructive/10 text-destructive-foreground">
                <Icon name="error" size={44} />
              </span>
              <h1 className="text-xl font-black">سفارش ثبت نشد</h1>
              <p className="text-sm leading-7 text-muted-foreground" role="alert">
                {refused}
              </p>
              <Button as={Link} block className="mt-2" href="/cart" size="lg" variant="primary">
                بازگشت به سبد
              </Button>
            </>
          ) : unconfirmed ? (
            <>
              <span className="shrink-0 text-muted-foreground">
                <Icon name="clock" size={40} />
              </span>
              <h1 className="text-xl font-black">منتظر تأیید بانک</h1>
              <p className="text-sm leading-7 text-muted-foreground">
                اگر مبلغ از حساب شما کم شده، دوباره پرداخت نکنید؛ سفارش شما تا چند دقیقهٔ دیگر خودکار ثبت
                می‌شود.
              </p>
              <div className="mt-2 grid w-full grid-cols-2 gap-2">
                <Button block onClick={() => window.location.reload()} size="lg" variant="primary">
                  بررسی دوباره
                </Button>
                <Button as={Link} block href="/" size="lg" variant="secondary">
                  صفحهٔ اصلی
                </Button>
              </div>
            </>
          ) : (
            <>
              <span className="shrink-0 text-muted-foreground">
                <Icon name="lock" size={40} />
              </span>
              <h1 className="text-xl font-black">در حال تأیید پرداخت…</h1>
              <p className="text-sm leading-7 text-muted-foreground">
                لطفاً این صفحه را نبندید؛ چند لحظه دیگر به صفحهٔ سفارش منتقل می‌شوید.
              </p>
              <Spinner size="lg" />
            </>
          )}
        </div>
      </div>
    </>
  )
}

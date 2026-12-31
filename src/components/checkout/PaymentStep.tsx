'use client'

import { useCoupon } from '@/components/Cart/useCoupon'
import { Message } from '@/components/Message'
import { toPersianDigits } from '@onyx/core/persian'
import { guestEmailFromMobile } from '@/lib/guestEmail'
import { cn } from '@/utilities/cn'
import { Textarea } from '@kashi-ui/react'
import { type PaymentRefusal, paymentRefusal, useCart, usePayments } from '@onyx/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { addressLines, RadioDot } from './ui'
import { CHECKOUT_SESSION_KEY } from './CheckoutPage'
import { CheckoutSection, CheckoutShell } from './CheckoutShell'
import { useCheckoutAuth, useCheckoutFlow } from './flowState'
import { gatewayMeta } from './gateways'
import { ShippingOptions } from './ShippingOptions'
import { type BankAccount, BankTransferDetails, type PaymentSettings } from './BankTransferDetails'
import { apiFetch } from '@onyx/core/shared'
import { clearCheckoutFlow } from './flowState'
import { useResetCartSession } from '@/providers/Ecommerce'
import { isShort, useCartTotals } from '@/components/Cart/cartData'
import { cartSecret } from '@/lib/cartSecret'
import { useOffers } from './useOffers'
import {
  EMPTY_RECEIPT,
  ReceiptFields,
  receiptComplete,
  receiptPartial,
  uploadReceipt,
  type ReceiptDraft,
} from './ReceiptFields'

/** مرحلهٔ ۳: توضیحات، انتخاب درگاه و پرداخت */
export const PaymentStep: React.FC = () => {
  const router = useRouter()
  const auth = useCheckoutAuth()
  const { initiatePayment, paymentMethods: allPaymentMethods } = usePayments()
  const resetCartSession = useResetCartSession()
  const { cart, refreshCart } = useCart()
  const [settings, setSettings] = useState<PaymentSettings>()
  const [bankAccount, setBankAccount] = useState<BankAccount>()
  const totals = useCartTotals()
  const instalments = settings?.instalments ?? []
  const { offers, pending: offersPending } = useOffers(totals.total, instalments.length > 0)
  const paymentMethods = allPaymentMethods.filter(({ name }) => {
    if (name === 'bankTransfer') return settings?.available
    if (instalments.includes(name)) return offers.some((o) => o.name === name)
    return settings?.gateways?.includes(name)
  })
  const [flow, update, hydrated] = useCheckoutFlow()
  const [error, setError] = useState<string>()
  const [refusal, setRefusal] = useState<PaymentRefusal['code']>()
  // با هر رد شدن به‌خاطر سبد یا ارسال، قیمت ارسال دوباره گرفته می‌شود
  const [quoteRound, setQuoteRound] = useState(0)
  const [redirecting, setRedirecting] = useState(false)
  const [receipt, setReceipt] = useState<ReceiptDraft>(EMPTY_RECEIPT)
  const patchReceipt = (patch: Partial<ReceiptDraft>) => setReceipt((r) => ({ ...r, ...patch }))

  useEffect(() => {
    apiFetch<PaymentSettings>('/api/bank-transfer/settings')
      .then(setSettings)
      .catch(() => setError('دریافت روش‌های پرداخت ناموفق بود. صفحه را تازه کنید.'))
  }, [])

  // برگشت با دکمهٔ Back از صفحهٔ بانک، همین صفحه را با حالت «در حال ثبت» زنده می‌کند
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setRedirecting(false)
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  const gateway =
    paymentMethods.find((m) => m.name === flow.gateway)?.name ?? paymentMethods[0]?.name ?? ''
  // انتخاب مشتری قسطی است ولی هنوز معلوم نیست این مبلغ پذیرفته می‌شود
  const offerPending = offersPending && instalments.includes(flow.gateway ?? '')
  const address = flow.address
  const [shippingReady, setShippingReady] = useState(false)
  const cartId = cart?.id
  // بعد از روش ارسال: secret سبد مهمان کمی بعد از بارگذاری صفحه نوشته می‌شود و پیش از آن سبد پیدا نمی‌شود
  const wantsAccount = gateway === 'bankTransfer' && shippingReady && !bankAccount
  useEffect(() => {
    if (!wantsAccount || !cartId) return
    apiFetch<BankAccount>('/api/bank-transfer/account', { body: { cartId, secret: cartSecret() } })
      .then(setBankAccount)
      .catch(() => setError('دریافت شمارهٔ حساب ناموفق بود. صفحه را تازه کنید.'))
  }, [cartId, wantsAccount])
  const coupon = useCoupon()
  // کد ثبت‌شده‌ای که دیگر معتبر نیست: سرور پرداخت را رد می‌کند، پس پیش از آن به مشتری گفته می‌شود
  const couponBlocked = coupon.status.applied && !coupon.status.valid

  const shortLine = totals.lines.find(isShort)
  // کد تخفیف کل مبلغ را پوشانده؛ سفارش بدون واریز و بدون درگاه ثبت می‌شود
  const free = totals.count > 0 && totals.shipping !== undefined && totals.total === 0

  // بدون آدرس به مرحلهٔ قبل برمی‌گردد (مثلاً بازکردن مستقیم لینک)
  useEffect(() => {
    if (!hydrated || auth === 'loading' || redirecting) return
    if (auth === 'guest' && !flow.mobile) router.replace('/checkout')
    else if (!address) router.replace('/checkout/address')
  }, [address, auth, flow.mobile, hydrated, redirecting, router])

  const customerEmail =
    auth === 'user' || !flow.mobile ? undefined : guestEmailFromMobile(flow.mobile)
  const canPay = Boolean(
    address &&
    gateway &&
    shippingReady &&
    !offerPending &&
    !couponBlocked &&
    !shortLine &&
    !coupon.loading &&
    (auth === 'user' || customerEmail),
  )

  const pay = async () => {
    if (!canPay || redirecting) return
    const bank = gateway === 'bankTransfer'
    if (bank && receiptPartial(receipt)) {
      const message =
        'برای ارسال رسید، نام واریزکننده، کد پیگیری و تصویر رسید را کامل کنید؛ یا همه را خالی بگذارید و بعداً از صفحهٔ سفارش بفرستید.'
      setError(message)
      toast.error(message)
      return
    }
    setError(undefined)
    setRefusal(undefined)
    setRedirecting(true)
    const customerNote = flow.notes?.trim().slice(0, 500)
    try {
      const result = (await initiatePayment(gateway, {
        additionalData: {
          ...(customerEmail ? { customerEmail } : {}),
          ...(customerNote ? { customerNote } : {}),
          billingAddress: address,
          shippingAddress: address,
        },
      })) as { orderID?: number; redirectUrl?: string }

      if (!result?.redirectUrl) throw new Error('آدرس درگاه دریافت نشد.')

      if (!bank) {
        sessionStorage.setItem(CHECKOUT_SESSION_KEY, JSON.stringify({ customerEmail, gateway }))
        window.location.assign(result.redirectUrl)
        return
      }

      // سفارش واریزی ثبت شد؛ از اینجا به بعد خطا نباید به «ثبت ناموفق» تعبیر شود
      const target = new URL(result.redirectUrl, window.location.origin)
      target.searchParams.set('placed', '1')
      if (result.orderID && receiptComplete(receipt) && !free) {
        try {
          await uploadReceipt(result.orderID, target.searchParams.get('accessToken') ?? '', receipt)
          target.searchParams.set('receipt', 'sent')
        } catch {
          target.searchParams.set('receipt', 'failed')
        }
      }
      // کاربر واردشده لینک دسترسی مهمان لازم ندارد؛ در نشانی نماند
      if (!customerEmail) ['accessToken', 'email'].forEach((key) => target.searchParams.delete(key))
      // سبد بسته شده؛ پاک‌کردن نشست پس از ارسال رسید تا صفحه وسط کار «سبد خالی» نشان ندهد
      clearCheckoutFlow()
      resetCartSession()
      window.location.assign(target.href)
    } catch (err) {
      let message =
        gateway === 'bankTransfer'
          ? 'ثبت سفارش واریز دستی ناموفق بود. سفارش‌های خود را بررسی کنید و در صورت ثبت‌نشدن دوباره تلاش کنید.'
          : instalments.includes(gateway)
            ? 'پرداخت قسطی این سفارش ممکن نشد. دوباره تلاش کنید یا روش دیگری انتخاب کنید.'
            : 'اتصال به درگاه پرداخت ناموفق بود. چند لحظه بعد دوباره تلاش کنید.'
      // شاید کد تخفیف در این فاصله نامعتبر شده باشد (سقف استفاده، پایان مهلت، ...)
      const latest = await coupon.reload()
      if (latest.applied && !latest.valid) {
        message = `کد تخفیف ${latest.code ?? ''} دیگر قابل استفاده نیست: ${latest.error ?? ''}`
      }
      // سرور دلیل را گفته و سبد یا استعلام ارسال را درست کرده؛ همان را نشان بده و صفحه را با آن یکی کن
      const refused = paymentRefusal(err)
      if (refused) {
        message = refused.message
        setRefusal(refused.code)
        if (refused.code === 'cart' || refused.code === 'stock') await refreshCart().catch(() => undefined)
        if (refused.code === 'cart' || refused.code === 'shipping') setQuoteRound((n) => n + 1)
      }
      setError(message)
      toast.error(message)
      setRedirecting(false)
    }
  }

  const ready = hydrated && auth !== 'loading' && Boolean(address)
  const lines = address ? addressLines(address) : undefined

  return (
    <CheckoutShell
      backHref="/checkout/address"
      cta={{
        disabled: !ready || !canPay,
        icon: 'lock',
        label: redirecting
          ? 'در حال ثبت…'
          : gateway !== 'bankTransfer' && !free
            ? 'پرداخت و ثبت سفارش'
            : receiptComplete(receipt) && !free
              ? 'ثبت سفارش و ارسال رسید'
              : 'ثبت سفارش',
        loading: redirecting,
        onClick: pay,
      }}
      note={
        gateway === 'bankTransfer' && !free
          ? 'پرداخت پس از تطبیق رسید با حساب فروشگاه تأیید می‌شود'
          : undefined
      }
      step={2}
      summaryItems
      title="پرداخت"
    >
      {!ready ? (
        <div
          aria-label="در حال بارگذاری"
          className="h-80 animate-pulse rounded-3xl bg-card"
          role="status"
        />
      ) : (
        <>
          <CheckoutSection
            action={
              <Link
                className="flex min-h-11 items-center px-2 text-sm font-bold text-brand-text hover:underline"
                href="/checkout/address"
              >
                تغییر
              </Link>
            }
            title="ارسال به"
          >
            <div className="flex flex-col gap-1 text-sm leading-7">
              <p className="font-bold">{lines?.place}</p>
              <p className="text-muted-foreground">{lines?.street}</p>
              <p className="text-muted-foreground">
                گیرنده: {lines?.name}
                {address?.postalCode && <> · کد پستی {toPersianDigits(address.postalCode)}</>}
              </p>
            </div>
          </CheckoutSection>

          <ShippingOptions key={quoteRound} onReady={setShippingReady} />

          <CheckoutSection title="روش پرداخت">
            {free ? (
              <p className="rounded-2xl bg-muted p-4 text-center text-sm text-muted-foreground">
                مبلغی برای پرداخت نمانده است؛ فقط سفارش را ثبت کنید.
              </p>
            ) : paymentMethods.length === 0 ? (
              <p className="rounded-2xl bg-muted p-4 text-center text-sm text-muted-foreground">
                {settings
                  ? 'اطلاعات حساب واریز هنوز توسط فروشگاه تکمیل نشده است. لطفاً با پشتیبانی تماس بگیرید.'
                  : 'در حال دریافت روش‌های پرداخت…'}
              </p>
            ) : (
              <ul
                aria-label="درگاه پرداخت"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
                role="radiogroup"
              >
                {paymentMethods.map((m) => {
                  const active = gateway === m.name
                  const meta = gatewayMeta(m.name, m.label)
                  const offer = offers.find((o) => o.name === m.name)
                  return (
                    <li className={offer && 'col-span-full'} key={m.name}>
                      <button
                        aria-checked={active}
                        className={cn(
                          'relative flex h-full w-full items-center rounded-2xl ring-1 transition',
                          offer
                            ? 'min-h-20 gap-3 py-3 pe-4 ps-11 text-start'
                            : 'min-h-28 flex-col justify-center gap-2 px-2 pb-3 pt-5 text-center',
                          active
                            ? 'bg-brand-soft/60 ring-2 ring-brand'
                            : 'ring-border hover:ring-muted-foreground/40',
                        )}
                        onClick={() => update({ gateway: m.name })}
                        role="radio"
                        type="button"
                      >
                        <span className={cn('absolute', offer ? 'inset-y-0 start-3.5 flex items-center' : 'start-2.5 top-2.5')}>
                          <RadioDot active={active} />
                        </span>
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-card ring-1 ring-border">
                          {meta.logo}
                        </span>
                        {offer ? (
                          <span className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-sm font-bold leading-6">{offer.title}</span>
                            <span className="text-xs leading-5 text-muted-foreground">{offer.description}</span>
                          </span>
                        ) : (
                          <>
                            <span className="text-xs font-bold leading-5 sm:text-sm">{meta.title}</span>
                            <span className="text-[11px] leading-4 text-muted-foreground">{meta.hint}</span>
                          </>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </CheckoutSection>

          {gateway === 'bankTransfer' && bankAccount && !free && (
            <>
              <CheckoutSection title="۱. واریز مبلغ">
                <BankTransferDetails
                  account={bankAccount}
                  amount={totals.total}
                  instructions={bankAccount.instructions}
                />
              </CheckoutSection>
              <CheckoutSection
                action={<span className="text-xs text-muted-foreground">اختیاری</span>}
                title="۲. ارسال رسید"
              >
                <p className="text-sm leading-7 text-muted-foreground">
                  اگر واریز کرده‌اید، رسید را همین‌جا بفرستید. اگر هنوز واریز نکرده‌اید، سفارش را
                  ثبت کنید و رسید را بعداً از صفحهٔ سفارش ارسال کنید؛ کالاها تا ۴۸ ساعت
                  برایتان رزرو می‌ماند و بعد از آن، سفارش بدون رسید لغو می‌شود.
                </p>
                <ReceiptFields disabled={redirecting} onChange={patchReceipt} value={receipt} />
              </CheckoutSection>
            </>
          )}

          <CheckoutSection title="توضیحات سفارش">
            <Textarea
              label="توضیحات"
              maxLength={500}
              onChange={(e) => update({ notes: e.target.value })}
              optional
              placeholder="مثلاً زمان مناسب تحویل یا نشانی دقیق‌تر"
              rows={3}
              value={flow.notes ?? ''}
            />
          </CheckoutSection>

          {couponBlocked && (
            <Message
              error={`کد تخفیف ${coupon.status.code} قابل استفاده نیست: ${coupon.status.error ?? ''} آن را از خلاصهٔ سفارش حذف کنید یا سبد را تغییر دهید.`}
            />
          )}
          {shortLine && (
            <Message
              error={
                <>
                  موجودی «{shortLine.product.title}» کافی نیست.{' '}
                  <Link className="font-bold underline underline-offset-4" href="/cart">
                    اصلاح سبد خرید
                  </Link>
                </>
              }
            />
          )}
          {error && (
            <Message
              error={
                <>
                  {error}
                  {refusal === 'purchased' && (
                    <>
                      {' '}
                      <Link
                        className="font-bold underline underline-offset-4"
                        href={auth === 'user' ? '/orders' : '/find-order'}
                      >
                        {auth === 'user' ? 'سفارش‌های من' : 'پیگیری سفارش'}
                      </Link>
                    </>
                  )}
                </>
              }
            />
          )}
        </>
      )}
    </CheckoutShell>
  )
}

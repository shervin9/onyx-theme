'use client'

import { Icon } from '@/components/icons/Icon'
import { normalizeMobile } from '@onyx/core/persian'
import { useSite } from '@/providers/Site'
import { storageKey } from '@/site.config'
import { MobileInput } from '@kashi-ui/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { CheckoutSection, CheckoutShell } from './CheckoutShell'
import { useCheckoutAuth, useCheckoutFlow } from './flowState'

/** کلید sessionStorage برای اطلاعاتی که بعد از برگشت از درگاه لازم است ({customerEmail, gateway}). */
export const CHECKOUT_SESSION_KEY = storageKey('checkout')

const FORM_ID = 'checkout-contact'

/** مرحلهٔ ۱: اطلاعات تماس. کاربر واردشده مستقیم به مرحلهٔ آدرس می‌رود. */
export const CheckoutPage: React.FC = () => {
  const auth = useCheckoutAuth()
  const router = useRouter()
  const { sms } = useSite()
  const [flow, update, hydrated] = useCheckoutFlow()
  const [mobile, setMobile] = useState<string>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    if (auth === 'user') router.replace('/checkout/address')
  }, [auth, router])

  const value = mobile ?? flow.mobile ?? ''
  const normalized = normalizeMobile(value)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!normalized) {
      setError('شمارهٔ موبایل معتبر وارد کنید؛ مثل ۰۹۱۲۱۲۳۴۵۶۷')
      return
    }
    const previous = flow.mobile
    update({
      mobile: normalized,
      // گیرندهٔ پیش‌فرض آدرس همان خریدار است، مگر اینکه خودش عوض کرده باشد
      ...(flow.address && (!flow.address.phone || flow.address.phone === previous)
        ? { address: { ...flow.address, phone: normalized } }
        : {}),
    })
    router.push('/checkout/address')
  }

  const checking = auth !== 'guest' || !hydrated

  return (
    <CheckoutShell
      backHref="/cart"
      cta={{ disabled: checking, form: FORM_ID, label: 'ادامه' }}
      step={0}
      title="اطلاعات تماس"
    >
      {checking ? (
        <div
          className="h-56 animate-pulse rounded-3xl bg-card"
          role="status"
          aria-label="در حال بررسی حساب کاربری"
        />
      ) : (
        <>
          <CheckoutSection title="شمارهٔ موبایل خریدار">
            <form className="flex flex-col gap-4" id={FORM_ID} noValidate onSubmit={submit}>
              <p className="text-sm leading-7 text-muted-foreground">
                {sms
                  ? 'بدون ثبت‌نام خرید کنید. کد پیگیری و وضعیت سفارش به همین شماره پیامک می‌شود.'
                  : 'بدون ثبت‌نام خرید کنید. با همین شماره سفارش را پیگیری می‌کنید.'}
              </p>
              <MobileInput
                autoFocus={!value}
                error={error}
                label="شمارهٔ موبایل"
                onValueChange={(next) => {
                  setMobile(next)
                  setError(undefined)
                }}
                required
                value={value}
              />
            </form>
          </CheckoutSection>

          {sms && (
            <Link
              className="surface flex min-h-16 items-center gap-3 p-4 transition-colors hover:bg-accent sm:p-5"
              href="/login?redirect=/checkout"
            >
              <span className="shrink-0 text-muted-foreground">
                <Icon name="user" size={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">ورود با کد یک‌بار مصرف</span>
                <span className="block text-xs leading-6 text-muted-foreground">
                  آدرس‌های ذخیره‌شده و سفارش‌های قبلی‌تان را ببینید.
                </span>
              </span>
              <Icon className="shrink-0 text-muted-foreground" name="chevron-left" size={20} />
            </Link>
          )}
        </>
      )}
    </CheckoutShell>
  )
}

'use client'

import { currenciesConfig } from '@onyx/core/shared'
import { EcommerceProvider, useEcommerce } from '@payloadcms/plugin-ecommerce/client/react'
import type { PaymentAdapterClient } from '@payloadcms/plugin-ecommerce/types'
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

import { clearCartStorage, useCartBackup } from './cartBackup'

const CartSessionContext = createContext<() => void>(() => undefined)

/** سبد فعلی را کنار می‌گذارد و سبد تازه شروع می‌شود (مثلاً بعد از ثبت سفارش) */
export const useResetCartSession = () => useContext(CartSessionContext)

const ActiveCart: React.FC<{ children: React.ReactNode; onClosed?: () => void }> = ({ children, onClosed }) => {
  const { cart } = useEcommerce()
  const reset = useResetCartSession()
  const purchased = Boolean(cart?.purchasedAt)
  useCartBackup(cart?.id)

  useEffect(() => {
    if (!purchased) return
    onClosed?.()
    reset()
  }, [purchased, reset, onClosed])

  // برای سبد بسته‌شده درخواست ارسال/تخفیف فرستاده نشود
  return purchased ? null : children
}

/** درگاه‌هایی که فرانت نشان می‌دهد؛ name باید با درگاه فعال فروشگاه یکی باشد */
export const defaultGateways: PaymentAdapterClient[] = [
  { name: 'bankTransfer', confirmOrder: false, initiatePayment: true, label: 'کارت‌به‌کارت / شبا' },
  { name: 'zarinpal', confirmOrder: true, initiatePayment: true, label: 'زرین‌پال' },
  { name: 'zibal', confirmOrder: true, initiatePayment: true, label: 'زیبال' },
  { name: 'snapppay', confirmOrder: true, initiatePayment: true, label: 'اسنپ‌پی' },
  { name: 'digipay', confirmOrder: true, initiatePayment: true, label: 'دیجی‌پی' },
]

export type CartProviderProps = {
  children: React.ReactNode
  gateways?: PaymentAdapterClient[]
  /** بعد از بسته شدن سبد (پرداخت موفق) */
  onCartClosed?: () => void
}

/** سبد خرید، آدرس‌ها و پرداخت؛ هوک‌ها: useCart، useAddresses، usePayments */
export const CartProvider: React.FC<CartProviderProps> = ({ children, gateways = defaultGateways, onCartClosed }) => {
  const [session, setSession] = useState(0)
  const reset = useCallback(() => {
    // کلیدهای خود افزونه؛ نشست‌های قبلی هم بازیابی می‌شوند
    clearCartStorage()
    setSession((value) => value + 1)
  }, [])

  return (
    <CartSessionContext value={reset}>
      <EcommerceProvider
        key={session}
        currenciesConfig={currenciesConfig}
        enableVariants={true}
        api={{
          cartsFetchQuery: {
            depth: 2,
            select: { purchasedAt: true },
            populate: {
              products: { slug: true, title: true, gallery: true, inventory: true },
              variants: { title: true, inventory: true },
            },
          },
        }}
        paymentMethods={gateways}
      >
        <ActiveCart onClosed={onCartClosed}>{children}</ActiveCart>
      </EcommerceProvider>
    </CartSessionContext>
  )
}

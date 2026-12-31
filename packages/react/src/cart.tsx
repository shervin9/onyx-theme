'use client'

import { currenciesConfig } from '@onyx/core/shared'
import { EcommerceProvider, useEcommerce } from '@payloadcms/plugin-ecommerce/client/react'
import type { PaymentAdapterClient } from '@payloadcms/plugin-ecommerce/types'
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

import { useAuth } from './auth'
import { CART_FIELDS, CartContext, useCartSession } from './cartActions'
import { clearCartStorage, useCartBackup } from './cartBackup'

const CartSessionContext = createContext<() => void>(() => undefined)

/** سبد فعلی را کنار می‌گذارد و سبد تازه شروع می‌شود (مثلاً بعد از ثبت سفارش) */
export const useResetCartSession = () => useContext(CartSessionContext)

type CartEvents = { onClosed?: () => void; onLinesDropped?: () => void }

const ActiveCart: React.FC<CartEvents & { children: React.ReactNode }> = ({ children, onClosed, onLinesDropped }) => {
  const session = useCartSession(onLinesDropped)
  const cart = session.cart
  const { onLogout } = useEcommerce()
  const { user } = useAuth()
  const reset = useResetCartSession()
  const purchased = Boolean(cart?.purchasedAt)
  useCartBackup(cart?.id)

  useEffect(() => {
    if (!purchased) return
    onClosed?.()
    reset()
  }, [purchased, reset, onClosed])

  // با خروج از حساب، سبد و آدرس‌های همان کاربر هم از این مرورگر می‌رود
  const signedIn = useRef(false)
  useEffect(() => {
    if (signedIn.current && user === null) onLogout()
    signedIn.current = Boolean(user)
  }, [onLogout, user])

  // برای سبد بسته‌شده درخواست ارسال/تخفیف فرستاده نشود
  return purchased ? null : <CartContext value={session}>{children}</CartContext>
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
  /** کالایی حذف یا پنهان شده و از سبد مشتری برداشته شد */
  onLinesDropped?: () => void
}

/** سبد خرید، آدرس‌ها و پرداخت؛ هوک‌ها: useCart، useAddresses، usePayments */
export const CartProvider: React.FC<CartProviderProps> = ({
  children,
  gateways = defaultGateways,
  onCartClosed,
  onLinesDropped,
}) => {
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
            populate: CART_FIELDS,
          },
        }}
        paymentMethods={gateways}
      >
        <ActiveCart onClosed={onCartClosed} onLinesDropped={onLinesDropped}>
          {children}
        </ActiveCart>
      </EcommerceProvider>
    </CartSessionContext>
  )
}

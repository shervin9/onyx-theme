'use client'

import type { ShippingOption } from '@onyx/core/shared'

import { Icon } from '@/components/icons/Icon'
import { Price } from '@/components/Price'
import { cn } from '@/utilities/cn'
import { useCart } from '@onyx/react'
import React, { useEffect, useRef, useState } from 'react'

import { RadioDot } from './ui'
import { CheckoutSection } from './CheckoutShell'
import { useCheckoutFlow } from './flowState'
import { apiFetch } from '@onyx/core/shared'
import { cartSecret } from '@/lib/cartSecret'

type QuoteResponse = {
  error?: string
  options?: ShippingOption[]
  quoteId?: number
  selected?: string
  warning?: string
}

/**
 * روش‌های ارسال با قیمت لحظه‌ای (پستکس) برای آدرس انتخاب‌شده.
 * قیمت در سرور محاسبه و ذخیره می‌شود؛ این‌جا فقط نمایش و انتخاب است.
 */
export const ShippingOptions: React.FC<{ onReady?: (ready: boolean) => void }> = ({ onReady }) => {
  const { cart } = useCart()
  const [flow, update] = useCheckoutFlow()
  const [state, setState] = useState<{
    error?: string
    loading: boolean
    options: ShippingOption[]
    quoteId?: number
  }>({
    loading: true,
    options: [],
  })
  const requestKey = useRef('')

  const address = flow.address
  const key = [cart?.id, cart?.subtotal, address?.state, address?.city, address?.postalCode].join(
    '|',
  )

  useEffect(() => {
    if (!cart?.id || !address?.city || requestKey.current === key) return
    requestKey.current = key
    onReady?.(false)
    const controller = new AbortController()
    apiFetch<QuoteResponse>('/api/shipping/quotes', {
      body: { address, cartId: cart.id, secret: cartSecret(), selected: flow.shippingQuote?.id },
      signal: controller.signal,
    })
      .then((data) => {
        if (!data.options?.length) throw new Error('روش ارسالی پیدا نشد.')
        const chosen = data.options.find((o) => o.id === data.selected) ?? data.options[0]!
        setState({ loading: false, options: data.options, quoteId: data.quoteId })
        update({
          shippingQuote: {
            eta: chosen.eta,
            id: chosen.id,
            label: chosen.label,
            price: chosen.price,
          },
        })
        onReady?.(true)
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return
        requestKey.current = ''
        setState({ error: err.message, loading: false, options: [] })
      })
    return () => {
      // اجرای دوبارهٔ effect (StrictMode یا تغییر آدرس) درخواست نیمه‌کاره را لغو می‌کند؛ پس باید دوباره ارسال شود
      controller.abort()
      requestKey.current = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const choose = (option: ShippingOption) => {
    update({
      shippingQuote: { eta: option.eta, id: option.id, label: option.label, price: option.price },
    })
    if (state.quoteId && cart?.id) {
      apiFetch('/api/shipping/select', {
        body: {
          cartId: cart.id,
          optionId: option.id,
          quoteId: state.quoteId,
          secret: cartSecret(),
        },
      }).catch(() => {
        // انتخاب در مرحلهٔ پرداخت دوباره در سرور بررسی می‌شود
      })
    }
  }

  return (
    <CheckoutSection title="روش ارسال">
      {state.loading ? (
        <div aria-label="در حال محاسبهٔ هزینهٔ ارسال" className="grid gap-3" role="status">
          {[0, 1].map((i) => (
            <div className="h-20 animate-pulse rounded-2xl bg-muted" key={i} />
          ))}
        </div>
      ) : state.error ? (
        <p className="rounded-2xl bg-error p-4 text-sm text-destructive-foreground">
          {state.error}
        </p>
      ) : (
        <ul className="grid gap-3">
          {state.options.map((option) => {
            const active = flow.shippingQuote?.id === option.id
            return (
              <li key={option.id}>
                <button
                  aria-pressed={active}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-2xl p-4 text-start ring-1 transition',
                    active
                      ? 'bg-brand-soft/60 ring-2 ring-brand'
                      : 'ring-border hover:ring-muted-foreground/40',
                  )}
                  onClick={() => choose(option)}
                  type="button"
                >
                  <RadioDot active={active} />
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-card text-brand-text ring-1 ring-border">
                    <Icon name="truck" size={24} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">{option.label}</span>
                    {option.description && (
                      <span className="block text-xs leading-6 text-muted-foreground">
                        {option.description}
                      </span>
                    )}
                    {option.eta && (
                      <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <Icon name="clock" size={14} />
                        {option.eta}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-end text-sm font-bold">
                    {option.price === 0 ? (
                      <span className="text-success-foreground">رایگان</span>
                    ) : (
                      <Price amount={option.price} as="span" />
                    )}
                    {option.price === 0 && option.basePrice > 0 && (
                      <span className="block text-xs font-normal text-muted-foreground line-through">
                        <Price amount={option.basePrice} as="span" />
                      </span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </CheckoutSection>
  )
}

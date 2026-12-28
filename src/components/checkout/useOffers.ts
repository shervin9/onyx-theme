'use client'

import type { PaymentOffers } from '@onyx/sdk'

import { apiFetch } from '@onyx/core/shared'
import { useEffect, useState } from 'react'

type Offers = PaymentOffers['offers']

/**
 * پیشنهاد درگاه‌های قسطی برای یک مبلغ (تومان). با هر تغییر مبلغ دوباره پرسیده می‌شود؛ تا جواب تازه برسد
 * قبلی می‌ماند (تا صفحه نپرد) و pending است. خطا یعنی بدون پیشنهاد.
 */
export const useOffers = (amount: number | undefined, enabled: boolean) => {
  const [state, setState] = useState<{ amount?: number; offers: Offers }>({ offers: [] })
  const wanted = enabled && amount && amount > 0 ? amount : undefined

  useEffect(() => {
    if (!wanted) return
    let current = true
    apiFetch<PaymentOffers>(`/api/onyx/payments/offers?amount=${wanted}`)
      .then(({ offers }) => offers, (): Offers => [])
      .then((offers) => {
        if (current) setState({ amount: wanted, offers })
      })
    return () => {
      current = false
    }
  }, [wanted])

  return {
    offers: wanted ? state.offers : [],
    pending: wanted !== undefined && state.amount !== wanted,
  }
}

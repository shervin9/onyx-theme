import type { Metadata } from 'next'

import { CheckoutPage } from '@/components/checkout/CheckoutPage'
import React from 'react'

export const metadata: Metadata = { title: 'اطلاعات تماس' }

export default function Checkout() {
  return <CheckoutPage />
}

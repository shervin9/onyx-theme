import type { Metadata } from 'next'

import { PaymentStep } from '@/components/checkout/PaymentStep'
import React from 'react'

export const metadata: Metadata = { title: 'پرداخت' }

export default function CheckoutPaymentPage() {
  return <PaymentStep />
}

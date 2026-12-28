import type { Metadata } from 'next'

import { ConfirmOrder } from '@/components/checkout/ConfirmOrder'
import React, { Suspense } from 'react'

export default function ConfirmOrderPage() {
  return (
    <Suspense fallback={null}>
      <ConfirmOrder />
    </Suspense>
  )
}

export const metadata: Metadata = {
  description: 'تأیید پرداخت و ثبت سفارش.',
  title: 'تأیید پرداخت',
}

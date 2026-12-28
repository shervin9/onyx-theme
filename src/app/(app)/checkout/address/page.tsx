import type { Metadata } from 'next'

import { AddressStep } from '@/components/checkout/AddressStep'
import React from 'react'

export const metadata: Metadata = { title: 'آدرس و ارسال' }

export default function CheckoutAddressPage() {
  return <AddressStep />
}

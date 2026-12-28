import type { Metadata } from 'next'

import React from 'react'

/** مراحل پرداخت ایندکس نمی‌شوند؛ هدر/فوتر سراسری در این مسیرها نمایش داده نمی‌شود (lib/routes.ts). */
export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: 'تکمیل خرید',
}

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children
}

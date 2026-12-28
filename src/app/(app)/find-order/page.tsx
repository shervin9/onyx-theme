import type { Metadata } from 'next'

import { KASHI_FIELD_RING } from '@/components/account/ui'
import { AppBar } from '@/components/AppBar'
import { FindOrderForm } from '@/components/forms/FindOrderForm'

export default function FindOrderPage() {
  return (
    <>
      <AppBar fallbackHref="/" title="پیگیری سفارش" />
      <div className="container py-6 lg:py-16">
        <div className={`surface mx-auto w-full max-w-md p-5 sm:p-8 ${KASHI_FIELD_RING}`}>
          <div className="mb-6 text-center">
            <h1 className="text-xl font-black">پیگیری سفارش</h1>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              شمارهٔ سفارش و موبایلی را که هنگام خرید وارد کرده‌اید بنویسید.
            </p>
          </div>
          <FindOrderForm />
        </div>
      </div>
    </>
  )
}

export const metadata: Metadata = {
  description: 'سفارش خود را با شمارهٔ سفارش و موبایل پیگیری کنید.',
  robots: { index: false },
  title: 'پیگیری سفارش',
}

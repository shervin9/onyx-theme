import type { PaymentAdapterClient } from '@payloadcms/plugin-ecommerce/types'

/** درگاه‌هایی که در صفحهٔ پرداخت به مشتری نمایش داده می‌شوند. */
export const gatewayClients: PaymentAdapterClient[] = [
  { name: 'bankTransfer', confirmOrder: false, initiatePayment: true, label: 'کارت‌به‌کارت / شبا' },
  { name: 'zarinpal', confirmOrder: true, initiatePayment: true, label: 'زرین‌پال' },
  { name: 'zibal', confirmOrder: true, initiatePayment: true, label: 'زیبال' },
  { name: 'snapppay', confirmOrder: true, initiatePayment: true, label: 'اسنپ‌پی' },
  { name: 'digipay', confirmOrder: true, initiatePayment: true, label: 'دیجی‌پی' },
  ...(process.env.NEXT_PUBLIC_PAYMENT_MOCK === 'true' && process.env.NODE_ENV !== 'production'
    ? [{ name: 'mock', confirmOrder: true, initiatePayment: true, label: 'آزمایشی (فقط توسعه)' }]
    : []),
]

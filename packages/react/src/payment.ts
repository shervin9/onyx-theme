/** سروری که پرداخت را رد کرده، سبد یا هزینهٔ ارسال را هم درست کرده است؛ `code` می‌گوید چه چیزی باید تازه شود */
export type PaymentRefusal = {
  code: 'cart' | 'coupon' | 'other' | 'purchased' | 'shipping' | 'stock'
  message: string
}

/** افزونه کل بدنهٔ پاسخ ناموفق initiatePayment را در متن خطا می‌گذارد؛ undefined یعنی سرور دلیل روشنی نداده */
export const paymentRefusal = (err: unknown): PaymentRefusal | undefined => {
  try {
    const body = JSON.parse((err as Error).message) as { cause?: { code?: string }; code?: string; message?: unknown }
    if (body.code && typeof body.message === 'string') return body as PaymentRefusal
    // بررسی خود افزونه پیش از درگاه
    if (body.cause?.code === 'OutOfStock')
      return { code: 'stock', message: 'موجودی یک یا چند کالای سبد شما کافی نیست.' }
  } catch {
    // پیام خطا JSON نیست
  }
  return undefined
}

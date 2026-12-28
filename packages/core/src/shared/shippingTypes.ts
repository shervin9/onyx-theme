/** گزینهٔ ارسالی که به مشتری نمایش داده می‌شود؛ قیمت همیشه در سرور محاسبه و ذخیره می‌شود. */
export type ShippingOption = {
  /** شناسهٔ پایدار: «flat» یا «postex:<courierCode>:<serviceCode>» */
  id: string
  /** «flat» (ارسال ثابت فروشگاه) یا شناسهٔ شرکت حمل، مثلاً «postex» */
  carrier: string
  courierCode?: string
  serviceCode?: string
  label: string
  description?: string
  /** متن زمان تحویل، مثلاً «۲ تا ۳ روز کاری» */
  eta?: string
  /** هزینه به تومان (بعد از اعمال ارسال رایگان) */
  price: number
  /** هزینهٔ اصلی پیش از ارسال رایگان (تومان) */
  basePrice: number
}

export type ShippingAddress = {
  state?: string | null
  city?: string | null
  postalCode?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  lat?: number | string | null
  lon?: number | string | null
}

export type ShippingParcel = {
  /** وزن کل به گرم */
  weight: number
  /** ارزش کالاها به تومان */
  value: number
  items: { description: string; price: number; quantity: number; sku?: string | null; weight: number }[]
}

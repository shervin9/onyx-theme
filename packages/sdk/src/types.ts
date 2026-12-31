/**
 * شکل داده‌های Storefront API فروشگاه‌های Onyx (`/api/storefront/*`).
 * همهٔ مبالغ به **تومان** و بدون اعشار است. نشانی تصاویر کامل (absolute) است.
 */

export type ID = number | string

export type Image = {
  url: string
  alt: string
  width?: number | null
  height?: number | null
}

export type Link = { label: string; url: string; newTab?: boolean }

export type SiteInfo = {
  name: string
  tagline: string
  /** معرفی کوتاه فروشگاه */
  description: string
  domain: string
  /** واحد پول همهٔ مبالغ */
  currency: 'IRT'
  /** پیامک وصل است؟ وگرنه ورود با کد و «خبرم کن» کار نمی‌کند (نسخه‌های قدیمی موتور این را ندارند) */
  sms?: boolean
  supportPhone?: string | null
  enamadCode?: string | null
  announcement?: { text: string; link?: string | null } | null
  shipping: {
    /** هزینهٔ ارسال ثابت (وقتی شرکت حملی فعال نیست) */
    flatCost: number
    /** آستانهٔ ارسال رایگان؛ ۰ یعنی ندارد */
    freeShippingThreshold: number
  }
  /** روش‌های پرداختی که الان قابل استفاده‌اند (نام درگاه برای initiatePayment) */
  /** instalment: پیش از نمایش باید پیشنهاد همان مبلغ پرسیده شود (checkout.offers) */
  paymentMethods: { instalment?: true; label: string; name: string }[]
  navigation: { header: Link[]; footer: Link[] }
  /** انتخاب‌های «سئو و هوش مصنوعی» پنل؛ سازنده‌های آماده در `@onyx/sdk/seo` */
  seo: {
    aiSearch: boolean
    aiTraining: boolean
    llmsTxt: boolean
    googleVerification?: string | null
    bingVerification?: string | null
    /** کد مالکیت دامنه برای <meta name="enamad"> */
    enamadVerification?: string | null
    /** شناسهٔ GTM-… ؛ فرانت خودش اسکریپت را بارگذاری می‌کند */
    googleTagManager?: string | null
    social: string[]
    /** مهلت بازگشت؛ ۰ یعنی بازگشت ندارد، null یعنی اعلام نشده */
    returnDays?: number | null
  }
}

export type CategoryRef = { id: ID; title: string; slug: string }

export type Category = CategoryRef & {
  /** نام آیکون (مجموعهٔ آیکون فروشگاه) */
  icon?: string | null
  /** آیکون SVG خود فروشگاه؛ اگر باشد جای icon می‌نشیند */
  customIcon?: Image | null
  image?: Image | null
  sortOrder?: number | null
}

export type ProductCard = {
  id: ID
  slug: string
  title: string
  /** قیمت فروش (اولین تنوع اگر تنوع‌دار است) */
  price: number | null
  /** قیمت قبل از تخفیف؛ فقط وقتی تخفیف هست */
  compareAt: number | null
  /** درصد تخفیف گردشده */
  discount: number
  image: Image | null
  inStock: boolean
  hasVariants: boolean
  categories: CategoryRef[]
}

export type VariantOption = { type: string; typeLabel: string; value: string; label: string }

export type ProductVariant = {
  id: ID
  title: string
  price: number | null
  inventory: number
  options: VariantOption[]
}

export type Product = ProductCard & {
  /** متن غنی Lexical (JSON)؛ برای نمایش از رندرکنندهٔ Lexical استفاده کنید */
  description: unknown
  gallery: Image[]
  inventory: number
  variants: ProductVariant[]
  sku?: string | null
  manufacturer?: string | null
  warranty?: string | null
  /** genuine | oem | aftermarket */
  originality?: string | null
  /** وزن با بسته‌بندی (گرم) */
  weight?: number | null
  specs: { title: string; value: string }[]
  related: ProductCard[]
  meta: { title?: string | null; description?: string | null; image?: Image | null }
  /** فیلدهای مخصوص هر فروشگاه (مثلاً سازگاری با خودرو) همان‌طور که در پنل تعریف شده‌اند */
  extra: Record<string, unknown>
}

export type ProductSort = 'newest' | 'cheapest' | 'expensive' | 'discount'

export type ProductQuery = {
  /** slug دسته */
  category?: string
  /** جستجو در عنوان و کد کالا */
  q?: string
  sort?: ProductSort
  page?: number
  /** حداکثر ۶۰ */
  limit?: number
}

/** شرط جستجو؛ همان شکل where در پی‌لود: { slug: { equals: 'x' } }، { and: [...] }، { or: [...] } */
export type Where = { and?: Where[]; or?: Where[] } & { [field: string]: unknown }

export type Paginated<T> = {
  docs: T[]
  page: number
  totalPages: number
  totalDocs: number
  limit?: number
  hasNextPage?: boolean
  hasPrevPage?: boolean
  nextPage?: number | null
  prevPage?: number | null
}

export type Page = {
  id: ID
  slug: string
  title: string
  /** بخش بالای صفحه؛ شکلش به فیلد hero فروشگاه بستگی دارد */
  hero: unknown
  /** بلوک‌های صفحه‌ساز با blockType؛ شکل هر بلوک مال UI فروشگاه است */
  layout: { blockType: string; [key: string]: unknown }[]
  meta: { title?: string | null; description?: string | null; image?: Image | null }
}

// ── سبد، کد تخفیف، ارسال و پرداخت (endpointهای هسته و پلاگین فروشگاه) ──

export type CartItemInput = { product: ID; variant?: ID; quantity?: number }

export type Cart = {
  id: ID
  /** secret سبد مهمان؛ برای همهٔ درخواست‌های بعدی سبد لازم است */
  secret?: string
  subtotal?: number | null
  currency?: string | null
  items?: { id?: string; product: unknown; variant?: unknown; quantity: number }[] | null
}

/** پاسخ تغییر سبد (افزودن، تغییر تعداد، حذف، خالی کردن) */
export type CartMutation = { success: boolean; message?: string; cart: Cart | null }

export type CouponStatus = {
  applied: boolean
  code?: string
  discount: number
  error?: string
  freeShipping?: boolean
  title?: string
  type?: 'fixed' | 'freeShipping' | 'percent'
  valid: boolean
}

export type ShippingAddressInput = {
  firstName?: string
  lastName?: string
  phone?: string
  state: string
  city: string
  addressLine1?: string
  addressLine2?: string
  postalCode?: string
  country?: string
}

export type ShippingOption = {
  id: string
  carrier: string
  label: string
  description?: string
  eta?: string
  price: number
  basePrice: number
}

export type ShippingQuote = {
  quoteId: ID
  options: ShippingOption[]
  selected?: string
  /** «fallback» وقتی شرکت حمل پاسخ نداد و ارسال ثابت نمایش داده شده */
  warning?: string
}

export type InitiatePaymentInput = {
  cartId: ID
  secret?: string
  customerEmail?: string
  billingAddress?: ShippingAddressInput
  shippingAddress?: ShippingAddressInput
}

export type InitiatePaymentResult = {
  message?: string
  /** آدرس صفحهٔ پرداخت درگاه؛ مرورگر را به آن ببرید */
  redirectUrl?: string
  reference?: string
  /** برای کارت‌به‌کارت: شناسهٔ سفارش در انتظار رسید */
  orderID?: ID
  accessToken?: string
}

export type ConfirmOrderResult = {
  message?: string
  orderID?: ID
  refId?: string
  transactionID?: ID
  /** توکن دسترسی مهمان به صفحهٔ سفارش */
  accessToken?: string
}

export type OtpRequestResult = { success: boolean; expiresIn: number; length: number; resendIn: number }
/** عضویت مشتری در کاتالوگ (محصولات ویژه)؛ pending یعنی فروشگاه هنوز تأیید نکرده است */
export type CatalogMembership = { id?: ID; status: 'approved' | 'pending'; title: string }
export type MyCatalogs = { catalogs: CatalogMembership[]; /** فروشگاه کد عضویت دارد */ codes: boolean }

/** نظر تأییدشدهٔ یک خریدار */
export type Review = {
  author: string
  body: string
  createdAt: string
  id: ID
  rating: number
  /** پاسخ فروشگاه */
  reply: string | null
}
export type ProductReviews = {
  /** میانگین با یک رقم اعشار؛ بدون نظر صفر */
  average: number
  count: number
  docs: Review[]
  page: number
  totalPages: number
}
export type ReviewInput = { author?: string; body?: string; product: ID; rating: number }
/** canReview: این کاربر کالا را خریده و سفارشش ارسال شده است */
export type MyReview = {
  canReview: boolean
  review: { author: string; body: string; rating: number; status: 'approved' | 'pending' | 'rejected' } | null
}

export type OtpVerifyResult = { isNew: boolean; user?: { id: ID; email?: string; mobile?: string } }

/** مرجوعی یک سفارش از دید مشتری */
export type OrderReturns = {
  /** آخرین مهلت ثبت؛ null یعنی مرجوعی برای این سفارش باز نیست */
  deadline: string | null
  /** ردیف‌هایی که هنوز می‌شود مرجوع کرد (line: شناسهٔ ردیف سفارش) */
  lines: { line: string; max: number; title: string }[]
  /** نام درگاهی که خودش پول را برمی‌گرداند (قسطی)؛ آن‌وقت refundAccount لازم نیست */
  refundVia: null | string
  returns: OrderReturn[]
}
export type ReturnReason = 'changed_mind' | 'defective' | 'not_as_described' | 'wrong_item'
export type OrderReturn = {
  id: ID
  createdAt: string
  items: { quantity: number; title: string }[]
  reason: ReturnReason
  status: 'approved' | 'cancelled' | 'received' | 'refunded' | 'rejected' | 'requested'
  /** پیام فروشگاه: نحوهٔ ارسال یا دلیل رد */
  reply: string | null
  refundAmount: number | null
  refundRef: string | null
}
export type ReturnInput = {
  order: ID
  items: { line: string; quantity: number }[]
  reason: ReturnReason
  note?: string
  /** کارت ۱۶ رقمی یا شبا برای برگشت پول؛ وقتی refundVia هست لازم نیست */
  refundAccount?: string
}

/** پیشنهاد پرداخت قسطی برای یک مبلغ؛ درگاهی که در فهرست نیست این مبلغ را نمی‌پذیرد */
export type PaymentOffers = {
  /** title و description متن خود درگاه است و باید بی‌تغییر نمایش داده شود */
  offers: { description: string; name: string; title: string }[]
}

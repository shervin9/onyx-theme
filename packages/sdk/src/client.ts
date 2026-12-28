import type {
  Cart,
  CartItemInput,
  CartMutation,
  CatalogMembership,
  Category,
  ConfirmOrderResult,
  CouponStatus,
  ID,
  InitiatePaymentInput,
  InitiatePaymentResult,
  MyCatalogs,
  MyReview,
  OtpRequestResult,
  OtpVerifyResult,
  PaymentOffers,
  Page,
  Paginated,
  Product,
  ProductCard,
  ProductQuery,
  OrderReturns,
  ProductReviews,
  ReturnInput,
  ReviewInput,
  ShippingAddressInput,
  ShippingQuote,
  SiteInfo,
  Where,
} from './types'

export class OnyxError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown,
  ) {
    super(message)
    this.name = 'OnyxError'
  }
}

export type OnyxClientOptions = {
  /** آدرس فروشگاه، مثلاً https://example.com (بدون /api) */
  baseUrl: string
  /** fetch سفارشی (تست، Next با cache یا SSR) */
  fetch?: typeof fetch
  /**
   * ارسال کوکی ورود. در مرورگر روی همان دامنه «include» بگذارید تا ورود پیامکی و سبد کاربر کار کند.
   * پیش‌فرض: same-origin
   */
  credentials?: RequestCredentials
  /** هدرهای اضافه (مثلاً Authorization: JWT … در سرور) */
  headers?: Record<string, string>
}

type Query = Record<string, unknown>

/** کدگذاری bracket مثل qs: { where: { slug: { equals: 'a' } } } → where[slug][equals]=a */
const encode = (params: URLSearchParams, key: string, value: unknown) => {
  if (value === undefined || value === null || value === '') return
  if (Array.isArray(value)) value.forEach((v, i) => encode(params, `${key}[${i}]`, v))
  else if (typeof value === 'object') for (const [k, v] of Object.entries(value)) encode(params, `${key}[${k}]`, v)
  else params.append(key, String(value))
}

const qs = (query: Query = {}) => {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) encode(params, key, value)
  const s = params.toString()
  return s ? `?${s}` : ''
}

/** تنظیمات اضافهٔ fetch برای یک درخواست؛ در Next مثلاً { next: { tags: ['products'] } } */
export type FetchOptions = RequestInit & { next?: { revalidate?: number | false; tags?: string[] } }

/** آرگومان‌های خواندن داده؛ همان شکل Local API پی‌لود */
export type FindArgs = {
  where?: Where
  limit?: number
  page?: number
  sort?: string | string[]
  depth?: number
  select?: Record<string, unknown>
  populate?: Record<string, unknown>
  draft?: boolean
  pagination?: boolean
  locale?: string
}

/**
 * کلاینت فروشگاه Onyx. در مرورگر و سرور (Node 18+، Next، Bun، Deno) کار می‌کند و وابستگی ندارد.
 *
 * ```ts
 * const onyx = createOnyxClient({ baseUrl: 'https://example.com' })
 * const { docs } = await onyx.products.list({ category: 'interior', sort: 'cheapest' })
 * ```
 */
export const createOnyxClient = (options: OnyxClientOptions) => {
  const { baseUrl, credentials = 'same-origin', fetch: fetchImpl = globalThis.fetch, headers = {} } = options
  const api = `${baseUrl.replace(/\/+$/, '')}/api`

  const request = async <T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    { body, query, init }: { body?: unknown; query?: Query; init?: FetchOptions } = {},
  ): Promise<T> => {
    const res = await fetchImpl(`${api}${path}${qs(query)}`, {
      ...init,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
        ...(init?.headers as Record<string, string> | undefined),
      },
      method,
    })
    const text = await res.text()
    let data: unknown = undefined
    try {
      data = text ? JSON.parse(text) : undefined
    } catch {
      data = text
    }
    if (!res.ok) {
      const d = data as { error?: string; errors?: { message?: string }[]; message?: string } | undefined
      throw new OnyxError(d?.error ?? d?.errors?.[0]?.message ?? d?.message ?? `HTTP ${res.status}`, res.status, data)
    }
    return data as T
  }

  const cartSecret = (secret?: string) => (secret ? { secret } : {})

  const orderToken = (token?: string): FetchOptions | undefined =>
    token ? { headers: { 'x-order-token': token } } : undefined

  /** endpointهای کد تخفیف برای کد نامعتبر هم وضعیت برمی‌گردانند (با کد ۴۰۰) */
  const couponStatus = (
    method: 'GET' | 'POST',
    path: string,
    init: { body?: unknown; query?: Query },
  ): Promise<CouponStatus & { reason?: string; retryable?: boolean }> =>
    request<CouponStatus>(method, path, init).catch((err: unknown) => {
      const data = err instanceof OnyxError ? (err.data as CouponStatus | undefined) : undefined
      if (data && typeof data === 'object' && 'valid' in data) return data
      throw err
    })

  return {
    /** درخواست خام به /api برای endpointهایی که متد اختصاصی ندارند */
    request,

    /**
     * نسخه‌ای از همین کلاینت با هدرهای اضافه؛ در رندر سرور برای فرستادن کوکی کاربر:
     * `onyx.with({ headers: { cookie } })`
     */
    with: (extra: Partial<OnyxClientOptions>) =>
      createOnyxClient({ ...options, ...extra, headers: { ...headers, ...extra.headers } }),

    /**
     * خواندن مستقیم کالکشن‌ها و تنظیمات سراسری، با همان آرگومان‌های Local API پی‌لود.
     * دسترسی‌ها مثل REST اعمال می‌شود: مهمان فقط دادهٔ عمومی را می‌بیند.
     */
    data: {
      find: <T = Record<string, unknown>>(collection: string, args: FindArgs = {}, init?: FetchOptions) =>
        request<Paginated<T>>('GET', `/${collection}`, { query: args, init }),
      findByID: <T = Record<string, unknown>>(
        collection: string,
        id: ID,
        args: Pick<FindArgs, 'depth' | 'select' | 'populate' | 'draft' | 'locale'> = {},
        init?: FetchOptions,
      ) => request<T>('GET', `/${collection}/${encodeURIComponent(String(id))}`, { query: args, init }),
      count: (collection: string, args: Pick<FindArgs, 'where'> = {}, init?: FetchOptions) =>
        request<{ totalDocs: number }>('GET', `/${collection}/count`, { query: args, init }),
      findGlobal: <T = Record<string, unknown>>(
        slug: string,
        args: Pick<FindArgs, 'depth' | 'select' | 'populate' | 'draft' | 'locale'> = {},
        init?: FetchOptions,
      ) => request<T>('GET', `/globals/${slug}`, { query: args, init }),
    },

    /** هویت فروشگاه، تنظیمات عمومی، روش‌های پرداخت و منوها */
    site: (init?: FetchOptions) => request<SiteInfo>('GET', '/storefront/site', { init }),

    categories: {
      list: () => request<{ docs: Category[] }>('GET', '/storefront/categories').then((r) => r.docs),
    },

    products: {
      list: (query: ProductQuery = {}) =>
        request<Paginated<ProductCard>>('GET', '/storefront/products', { query }),
      /** محصول با slug؛ اگر نبود OnyxError با status 404 */
      get: (slug: string) =>
        request<Product>('GET', `/storefront/products/${encodeURIComponent(slug)}`),
    },

    pages: {
      /** صفحهٔ صفحه‌ساز؛ صفحهٔ اول slug «home» دارد */
      get: (slug: string) => request<Page>('GET', `/storefront/pages/${encodeURIComponent(slug)}`),
    },

    cart: {
      /** سبد تازه؛ secret پاسخ را برای مهمان نگه دارید (localStorage) */
      create: async (items: CartItemInput[] = []) => {
        const res = await request<{ doc: Cart }>('POST', '/carts', {
          body: { currency: 'IRT', items: items.map((i) => ({ quantity: 1, ...i })) },
        })
        return res.doc
      },
      get: (id: ID, secret?: string) =>
        request<Cart>('GET', `/carts/${id}`, { query: { depth: 1, ...cartSecret(secret) } }),

      addItem: (id: ID, item: CartItemInput, secret?: string) =>
        request<CartMutation>('POST', `/carts/${id}/add-item`, {
          body: {
            item: { product: item.product, ...(item.variant ? { variant: item.variant } : {}) },
            quantity: item.quantity ?? 1,
            ...cartSecret(secret),
          },
        }),
      /** quantity مثبت: تعداد جدید؛ برای حذف از removeItem استفاده کنید */
      updateItem: (id: ID, itemId: string, quantity: number, secret?: string) =>
        request<CartMutation>('POST', `/carts/${id}/update-item`, {
          body: { itemID: itemId, quantity, ...cartSecret(secret) },
        }),
      removeItem: (id: ID, itemId: string, secret?: string) =>
        request<CartMutation>('POST', `/carts/${id}/remove-item`, { body: { itemID: itemId, ...cartSecret(secret) } }),
      clear: (id: ID, secret?: string) =>
        request<CartMutation>('POST', `/carts/${id}/clear`, { body: cartSecret(secret) }),
    },

    coupons: {
      /**
       * ثبت کد تخفیف روی سبد. کد نامعتبر خطا نمی‌دهد: وضعیت با valid=false و error برمی‌گردد
       * (reason مثل min_subtotal یا expired؛ retryable یعنی با تغییر سبد ممکن است معتبر شود).
       */
      apply: (cartId: ID, code: string, secret?: string, mobile?: string) =>
        couponStatus('POST', '/coupons/apply', { body: { cartId, code, mobile, ...cartSecret(secret) } }),
      remove: (cartId: ID, secret?: string) =>
        couponStatus('POST', '/coupons/remove', { body: { cartId, ...cartSecret(secret) } }),
      /** وضعیت فعلی کد سبد؛ با هر تغییر سبد دوباره محاسبه می‌شود */
      status: (cartId: ID, secret?: string, mobile?: string) =>
        couponStatus('GET', '/coupons/status', { query: { cartId, mobile, secret } }),
    },

    shipping: {
      /** گزینه‌ها و قیمت ارسال برای سبد و آدرس؛ استعلام در سرور ذخیره می‌شود و پرداخت از همان قیمت می‌گیرد */
      quote: (cartId: ID, address: ShippingAddressInput, secret?: string, selected?: string) =>
        request<ShippingQuote>('POST', '/shipping/quotes', {
          body: { address, cartId, selected, ...cartSecret(secret) },
        }),
      select: (cartId: ID, quoteId: ID, optionId: string, secret?: string) =>
        request<{ ok: boolean }>('POST', '/shipping/select', {
          body: { cartId, optionId, quoteId, ...cartSecret(secret) },
        }),
    },

    checkout: {
      /** درگاه‌های قسطی برای این مبلغ (تومان)؛ با هر تغییر مبلغ نهایی دوباره بپرسید */
      offers: (amount: number) => request<PaymentOffers>('GET', '/onyx/payments/offers', { query: { amount } }),
      /**
       * شروع پرداخت. gateway یکی از site().paymentMethods است (مثلاً zarinpal یا bankTransfer).
       * برای درگاه آنلاین مرورگر را به redirectUrl ببرید؛ درگاه به /checkout/confirm-order?gateway=… برمی‌گردد.
       */
      initiatePayment: (gateway: string, input: InitiatePaymentInput) =>
        request<InitiatePaymentResult>('POST', `/payments/${gateway}/initiate`, {
          body: {
            billingAddress: input.billingAddress ?? input.shippingAddress,
            cartID: input.cartId,
            currency: 'IRT',
            customerEmail: input.customerEmail,
            shippingAddress: input.shippingAddress,
            ...cartSecret(input.secret),
          },
        }),
      /** تأیید پرداخت پس از بازگشت از درگاه (reference از پارامترهای بازگشت) */
      confirmOrder: (
        gateway: string,
        input: { cartId: ID; reference: string; secret?: string; customerEmail?: string },
      ) =>
        request<ConfirmOrderResult>('POST', `/payments/${gateway}/confirm-order`, {
          body: {
            cartID: input.cartId,
            customerEmail: input.customerEmail,
            reference: input.reference,
            ...cartSecret(input.secret),
          },
        }),
    },

    /** محصولات ویژهٔ اعضا؛ بعد از عضویت، همهٔ خواندن‌های همین کاربر آن‌ها را هم برمی‌گرداند */
    catalogs: {
      mine: () => request<MyCatalogs>('GET', '/catalogs/mine'),
      /** کد نامعتبر OnyxError با پیام فارسی می‌دهد */
      join: (code: string) => request<CatalogMembership>('POST', '/catalogs/join', { body: { code } }),
    },

    /** نظر خریداران؛ نظر تازه یا ویرایش‌شده تا تأیید فروشگاه نمایش داده نمی‌شود */
    reviews: {
      list: (product: ID, page = 1, init?: FetchOptions) =>
        request<ProductReviews>('GET', `/reviews/product/${product}`, { init, query: { page } }),
      mine: (product: ID) => request<MyReview>('GET', '/reviews/mine', { query: { product } }),
      submit: (input: ReviewInput) => request<{ status: 'pending' }>('POST', '/reviews/submit', { body: input }),
    },

    /** مرجوعی؛ مهمان accessToken لینک سفارش را هم می‌دهد */
    returns: {
      get: (order: ID, accessToken?: string) =>
        request<OrderReturns>('GET', `/returns/order/${order}`, { init: orderToken(accessToken) }),
      submit: (input: ReturnInput, accessToken?: string) =>
        request<OrderReturns>('POST', '/returns/submit', { body: input, init: orderToken(accessToken) }),
      cancel: (id: ID, accessToken?: string) =>
        request<OrderReturns>('POST', `/returns/${id}/cancel`, { init: orderToken(accessToken) }),
    },

    /** «موجود شد خبرم کن»؛ کاربر واردشده mobile لازم ندارد */
    stockAlerts: {
      subscribe: (input: { mobile?: string; product: ID; variant?: ID }) =>
        request<{ ok: boolean }>('POST', '/stock-alerts/subscribe', { body: input }),
    },

    auth: {
      /** ارسال کد ورود پیامکی */
      requestOtp: (mobile: string) =>
        request<OtpRequestResult>('POST', '/otp/request', { body: { mobile } }),
      /** تأیید کد؛ کوکی ورود (payload-token) را سرور ست می‌کند */
      verifyOtp: (mobile: string, code: string) =>
        request<OtpVerifyResult>('POST', '/otp/verify', { body: { code, mobile } }),
      me: () => request<{ user: OtpVerifyResult['user'] | null }>('GET', '/users/me'),
      logout: () => request<unknown>('POST', '/users/logout'),
    },
  }
}

export type OnyxClient = ReturnType<typeof createOnyxClient>

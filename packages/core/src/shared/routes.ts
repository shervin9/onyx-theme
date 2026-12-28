/** مسیر عمومی سندهایی که صفحه دارند (صفحه‌ها در ریشه) */
export const routePrefix: Record<string, string> = {
  campaigns: '/campaign',
  categories: '/category',
  pages: '',
  products: '/products',
}

/** مسیر عمومی یک سند؛ صفحهٔ home ← / */
export const publicPath = (collection: string, slug?: null | string) => {
  if (!slug || !(collection in routePrefix)) return null
  return collection === 'pages' && slug === 'home' ? '/' : `${routePrefix[collection]}/${slug}`
}

const decode = (value: string) => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * شکل یکتای مسیر برای مقایسه: بدون دامنه، پارامتر و اسلش پایانی و با حروف فارسی خوانا.
 * «https://old.ir/product/%DA%A9%D9%88%D9%84%D9%87/?a=1» → «/product/کوله»
 */
export const normalizePath = (value: string) => {
  const path = decode(value.trim().replace(/^https?:\/\/[^/]+/i, '').replace(/[?#].*$/, ''))
  return `/${path.replace(/^\/+|\/+$/g, '')}`
}

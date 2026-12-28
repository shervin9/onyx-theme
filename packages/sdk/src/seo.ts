/**
 * سازنده‌های سئو برای هر فرانت Onyx: دادهٔ ساختاریافتهٔ schema.org، قواعد ربات‌ها، llms.txt و نسخهٔ
 * Markdown محصول. تابع‌های خالص بدون وابستگی؛ مبلغ‌ها تومان‌اند و در schema.org به ریال تبدیل می‌شوند.
 */

type Json = Record<string, unknown>

/** متن امن برای داخل <script type="application/ld+json">؛ متن محصول نمی‌تواند تگ را ببندد */
export const jsonLdText = (data: unknown) =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

const abs = (base: string, path: string) => new URL(path, base).href

/** ارقام فارسی شمارهٔ تلفن را لاتین می‌کند؛ شمارهٔ نمونه (همهٔ رقم‌های آخر صفر) منتشر نمی‌شود */
const phoneNumber = (value?: null | string) => {
  const latin = (value ?? '').replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[^\d+]/g, '')
  if (latin.length < 5 || /0{6,}$/.test(latin)) return undefined
  return latin.replace(/^0(?=\d{10}$)/, '+98')
}

const returnPolicy = (days?: null | number): Json | undefined =>
  typeof days !== 'number'
    ? undefined
    : {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IR',
        ...(days > 0
          ? {
              merchantReturnDays: days,
              returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
            }
          : { returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted' }),
      }

export type StoreSeo = {
  description?: string
  /** مسیر یا نشانی لوگو، دست‌کم ۱۱۲×۱۱۲ */
  logo?: string
  name: string
  phone?: null | string
  returnDays?: null | number
  social?: null | string[]
  /** نشانی کامل سایت */
  url: string
}

/** فروشگاه و وب‌سایت؛ فقط در صفحهٔ اصلی */
export const storeJsonLd = ({ description, logo, name, phone, returnDays, social, url }: StoreSeo) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@id': `${url}/#store`,
      '@type': 'OnlineStore',
      description,
      hasMerchantReturnPolicy: returnPolicy(returnDays),
      logo: logo ? abs(url, logo) : undefined,
      name,
      sameAs: social?.length ? social : undefined,
      telephone: phoneNumber(phone),
      url,
    },
    { '@id': `${url}/#website`, '@type': 'WebSite', inLanguage: 'fa-IR', name, publisher: { '@id': `${url}/#store` }, url },
  ],
})

/** مسیر صفحه؛ مورد آخر (صفحهٔ فعلی) لینک لازم ندارد */
export const breadcrumbJsonLd = (url: string, items: { href?: string; label: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    item: item.href ? abs(url, item.href) : undefined,
    name: item.label,
    position: i + 1,
  })),
})

export type ProductSeo = {
  brand?: null | string
  category?: null | string
  /** قیمت قبل از تخفیف (تومان)؛ فقط اگر بیشتر از قیمت باشد خط‌خورده اعلام می‌شود */
  compareAt?: null | number
  description?: null | string
  id: number | string
  images: string[]
  inStock: boolean
  name: string
  /** مسیر صفحهٔ محصول */
  path: string
  /** تومان */
  price?: null | number
  /** نظر خریداران؛ فقط وقتی دست‌کم یک نظر هست اعلام می‌شود */
  reviews?: null | {
    average: number
    count: number
    docs: { author: string; body: string; createdAt: string; rating: number }[]
  }
  sku?: null | string
  specs?: { title: string; value: string }[]
  variants?: {
    id: number | string
    images?: string[]
    inStock: boolean
    options: { label: string; type: string }[]
    price?: null | number
  }[]
}

/** نوع تنوع فارسی یا لاتین ← ویژگی استاندارد schema.org؛ بقیه additionalProperty می‌شوند */
const VARIES: [RegExp, 'color' | 'material' | 'pattern' | 'size'][] = [
  [/رنگ|colou?r/i, 'color'],
  [/سایز|اندازه|size/i, 'size'],
  [/جنس|material/i, 'material'],
  [/طرح|pattern/i, 'pattern'],
]
const variesBy = (type: string) => VARIES.find(([re]) => re.test(type))?.[1]

const property = (name: string, value: string) => ({ '@type': 'PropertyValue', name, value })

export const productJsonLd = (p: ProductSeo, store: Pick<StoreSeo, 'name' | 'returnDays' | 'url'>): Json => {
  const url = abs(store.url, p.path)
  const offer = (price: null | number | undefined, inStock: boolean, offerUrl: string) =>
    !price
      ? undefined
      : {
          '@type': 'Offer',
          availability: `https://schema.org/${inStock ? 'InStock' : 'OutOfStock'}`,
          hasMerchantReturnPolicy: returnPolicy(store.returnDays),
          itemCondition: 'https://schema.org/NewCondition',
          price: price * 10,
          priceCurrency: 'IRR',
          priceSpecification:
            p.compareAt && p.compareAt > price
              ? {
                  '@type': 'UnitPriceSpecification',
                  price: p.compareAt * 10,
                  priceCurrency: 'IRR',
                  priceType: 'https://schema.org/StrikethroughPrice',
                }
              : undefined,
          seller: { '@type': 'OnlineStore', name: store.name },
          url: offerUrl,
        }
  const images = p.images.map((i) => abs(store.url, i))
  const common = {
    '@context': 'https://schema.org',
    aggregateRating: p.reviews?.count
      ? {
          '@type': 'AggregateRating',
          bestRating: 5,
          ratingValue: p.reviews.average,
          reviewCount: p.reviews.count,
          worstRating: 1,
        }
      : undefined,
    review: p.reviews?.docs.length
      ? p.reviews.docs.slice(0, 5).map((r) => ({
          '@type': 'Review',
          author: { '@type': 'Person', name: r.author },
          datePublished: r.createdAt.slice(0, 10),
          reviewBody: r.body || undefined,
          reviewRating: { '@type': 'Rating', bestRating: 5, ratingValue: r.rating, worstRating: 1 },
        }))
      : undefined,
    brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
    category: p.category ?? undefined,
    description: p.description || undefined,
    name: p.name,
    url,
  }
  const additionalProperty = p.specs?.length ? p.specs.map((s) => property(s.title, s.value)) : undefined

  if (!p.variants?.length)
    return {
      ...common,
      '@type': 'Product',
      additionalProperty,
      image: images,
      offers: offer(p.price, p.inStock, url),
      sku: p.sku || String(p.id),
    }

  const types = new Set(p.variants.flatMap((v) => v.options.map((o) => variesBy(o.type))).filter((t) => t !== undefined))
  return {
    ...common,
    '@type': 'ProductGroup',
    additionalProperty,
    hasVariant: p.variants.map((v) => {
      const other = v.options.filter((o) => !variesBy(o.type))
      return {
        '@type': 'Product',
        ...Object.fromEntries(v.options.flatMap((o) => (variesBy(o.type) ? [[variesBy(o.type), o.label]] : []))),
        additionalProperty: other.length ? other.map((o) => property(o.type, o.label)) : undefined,
        image: v.images?.length ? v.images.map((i) => abs(store.url, i)) : images,
        name: [p.name, ...v.options.map((o) => o.label)].join(' '),
        offers: offer(v.price ?? p.price, v.inStock, `${url}?variant=${v.id}`),
        sku: `${p.sku || p.id}-${v.id}`,
      }
    }),
    productGroupID: String(p.id),
    variesBy: types.size ? [...types].map((t) => `https://schema.org/${t}`) : undefined,
  }
}

/** ربات‌هایی که صفحه را برای پاسخ به کاربر می‌خوانند و معمولاً به سایت لینک می‌دهند */
export const AI_SEARCH_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
]

/** ربات‌ها و نشانه‌هایی که فقط برای آموزش مدل‌اند؛ بستنشان روی نتایج جستجو اثر ندارد */
export const AI_TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'meta-externalagent',
  'Bytespider',
]

export type RobotsRule = { allow?: string | string[]; disallow?: string | string[]; userAgent: string | string[] }

/** قواعد robots.txt؛ عکس محصول زیر /api/media است و باید باز بماند */
export const robotsRules = ({
  aiSearch = true,
  aiTraining = true,
  disallow,
}: {
  aiSearch?: boolean | null
  aiTraining?: boolean | null
  /** مسیرهای خصوصی فرانت */
  disallow: string[]
}): RobotsRule[] => [
  { allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/', ...disallow], userAgent: '*' },
  ...(aiSearch === false ? [{ disallow: '/', userAgent: AI_SEARCH_BOTS }] : []),
  ...(aiTraining === false ? [{ disallow: '/', userAgent: AI_TRAINING_BOTS }] : []),
]

const toman = (value: number) => `${value.toLocaleString('en-US')} تومان`
const line = (value: string) => value.replace(/\s+/g, ' ').trim()

/** متن llms.txt (https://llmstxt.org): معرفی کوتاه و لینک صفحه‌های اصلی */
export const llmsTxt = ({
  categories,
  facts,
  pages = [],
  products,
  store,
}: {
  categories: { path: string; title: string }[]
  /** واقعیت‌های خرید: ارسال، بازگشت، تماس */
  facts: string[]
  pages?: { path: string; title: string }[]
  products: { inStock: boolean; path: string; price?: null | number; title: string }[]
  store: Pick<StoreSeo, 'description' | 'name' | 'url'>
}) => {
  const link = (title: string, path: string) =>
    `[${line(title).replace(/[[\]]/g, '')}](${abs(store.url, path)})`
  const section = (title: string, rows: string[]) =>
    rows.length ? [`## ${title}`, '', ...rows.map((r) => `- ${r}`), ''] : []
  return [
    `# ${store.name}`,
    '',
    ...(store.description ? [`> ${line(store.description)}`, ''] : []),
    ...facts.map((f) => `- ${line(f)}`),
    '',
    ...section('دسته‌بندی‌ها', categories.map((c) => link(c.title, c.path))),
    ...section(
      'محصولات',
      products.map(
        (p) =>
          `${link(p.title, `${p.path}.md`)}: ${p.price ? toman(p.price) : 'بدون قیمت'}، ${p.inStock ? 'موجود' : 'ناموجود'}`,
      ),
    ),
    ...section('صفحه‌ها', pages.map((p) => link(p.title, p.path))),
  ].join('\n')
}

type LexNode = { children?: LexNode[]; fields?: { url?: string }; listType?: string; tag?: string; text?: string; type?: string }

/** متن غنی Payload (Lexical) ← Markdown ساده: تیتر، پاراگراف، فهرست و لینک */
export const richTextToMarkdown = (data: unknown): string => {
  const inline = (node: LexNode): string => {
    if (node.type === 'linebreak') return '\n'
    const text = node.text ?? (node.children ?? []).map(inline).join('')
    return node.type === 'link' && node.fields?.url ? `[${text}](${node.fields.url})` : text
  }
  const block = (node: LexNode): string => {
    if (node.type === 'heading') return `${'#'.repeat(Math.max(3, Number(node.tag?.[1] ?? 3)))} ${inline(node)}`
    if (node.type === 'list')
      return (node.children ?? [])
        .map((li, i) => `${node.listType === 'number' ? `${i + 1}.` : '-'} ${line(inline(li))}`)
        .join('\n')
    return inline(node).trim()
  }
  const root = (data as { root?: LexNode } | null | undefined)?.root
  return (root?.children ?? []).map(block).filter(Boolean).join('\n\n')
}

/** یک محصول به‌صورت متن ساده برای دستیارها */
export const productMarkdown = (p: ProductSeo & { body?: string }, store: Pick<StoreSeo, 'name' | 'returnDays' | 'url'>) => {
  const facts: [string, null | string | undefined][] = [
    ['قیمت', p.price ? toman(p.price) : null],
    ['قیمت قبل از تخفیف', p.price && p.compareAt && p.compareAt > p.price ? toman(p.compareAt) : null],
    ['موجودی', p.inStock ? 'موجود' : 'ناموجود'],
    ['برند', p.brand],
    ['دسته', p.category],
    ['کد کالا', p.sku],
    ['امتیاز خریداران', p.reviews?.count ? `${p.reviews.average} از ۵ (${p.reviews.count} نظر)` : null],
    ['مهلت بازگشت', store.returnDays ? `${store.returnDays} روز` : null],
    ['خرید', abs(store.url, p.path)],
  ]
  return [
    `# ${p.name}`,
    '',
    ...facts.filter(([, v]) => v).map(([k, v]) => `- ${k}: ${v}`),
    '',
    ...(p.variants?.length
      ? [
          '## مدل‌ها',
          '',
          ...p.variants.map((v) => {
            const price = v.price ?? p.price
            return `- ${v.options.map((o) => `${o.type}: ${o.label}`).join('، ')}: ${price ? toman(price) : 'بدون قیمت'}، ${v.inStock ? 'موجود' : 'ناموجود'}`
          }),
          '',
        ]
      : []),
    ...(p.specs?.length ? ['## مشخصات', '', ...p.specs.map((s) => `- ${s.title}: ${line(s.value)}`), ''] : []),
    ...(p.body ? ['## معرفی', '', p.body, ''] : []),
    `فروشنده: ${store.name}`,
    '',
  ].join('\n')
}

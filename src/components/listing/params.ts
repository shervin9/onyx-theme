import { DEFAULT_SORT, type SortKey, sorting } from '@/lib/constants'

export const PAGE_SIZE = 24

export type SearchParams = { [key: string]: string | string[] | undefined }

/** وضعیت فهرست محصولات؛ همه‌چیز در نشانی صفحه نگه‌داری می‌شود تا قابل اشتراک و SSR باشد. */
export type ListingParams = {
  brand: string[]
  car?: string
  category: string[]
  inStock: boolean
  max?: number
  min?: number
  page: number
  q?: string
  sort: SortKey
}

const many = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean)

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const num = (value: string | string[] | undefined) => {
  const n = Number(one(value))
  return Number.isFinite(n) && n > 0 ? Math.round(n) : undefined
}

export const parseListingParams = (sp: SearchParams): ListingParams => {
  const sort = one(sp.sort)
  return {
    brand: many(sp.brand),
    car: one(sp.car) || undefined,
    category: many(sp.category).filter((c) => /^\d+$/.test(c)),
    inStock: one(sp.inStock) === '1',
    max: num(sp.max),
    min: num(sp.min),
    page: Math.max(1, Math.min(num(sp.page) ?? 1, 50)),
    q: one(sp.q)?.trim() || undefined,
    sort: sorting.some((s) => s.value === sort) ? (sort as SortKey) : DEFAULT_SORT,
  }
}

export const toQueryString = (p: ListingParams) => {
  const qs = new URLSearchParams()
  if (p.q) qs.set('q', p.q)
  p.category.forEach((c) => qs.append('category', c))
  if (p.car) qs.set('car', p.car)
  p.brand.forEach((b) => qs.append('brand', b))
  if (p.min) qs.set('min', String(p.min))
  if (p.max) qs.set('max', String(p.max))
  if (p.inStock) qs.set('inStock', '1')
  if (p.sort !== DEFAULT_SORT) qs.set('sort', p.sort)
  if (p.page > 1) qs.set('page', String(p.page))
  return qs.toString()
}

export const listingHref = (basePath: string, p: ListingParams) => {
  const qs = toQueryString(p)
  return qs ? `${basePath}?${qs}` : basePath
}

/** تعداد فیلترهای فعال (برای نشان روی دکمهٔ «فیلترها»)؛ جستجو و مرتب‌سازی حساب نمی‌شوند. */
export const countActiveFilters = (p: ListingParams) =>
  p.category.length +
  p.brand.length +
  (p.car ? 1 : 0) +
  (p.min || p.max ? 1 : 0) +
  (p.inStock ? 1 : 0)

export const clearFilters = (p: ListingParams): ListingParams => ({
  ...p,
  brand: [],
  car: undefined,
  category: [],
  inStock: false,
  max: undefined,
  min: undefined,
  page: 1,
})

import type { Metadata } from 'next'

import { Icon } from '@/components/icons/Icon'
import { ProductGrid } from '@/components/ProductGrid'
import { toPersianDigits } from '@onyx/core/persian'
import { getVehicleCatalog } from '@/lib/vehicles'
import Link from 'next/link'
import React from 'react'

import { ListingEmpty } from './EmptyState'
import { ListingFrame } from './ListingFrame'
import { LoadMore } from './LoadMore'
import {
  clearFilters,
  countActiveFilters,
  listingHref,
  parseListingParams,
  type SearchParams,
} from './params'
import { getFacets, getListing, getListingTitle } from './query'
import { categoryHref } from '@/lib/categoryHref'
import { DEFAULT_SORT } from '@/lib/constants'
import { pageMetadata } from '@/lib/seo'
import { siteConfig } from '@/site.config'
import { getSite } from '@/lib/site'

type Props = {
  /** مسیری که فیلترها روی آن اعمال می‌شوند، مثل /shop یا /search */
  basePath: '/search' | '/shop'
  searchParams: SearchParams
  /** عنوان ثابت (صفحهٔ دسته)؛ بدون آن از فیلترها ساخته می‌شود */
  title?: string
}

/**
 * عنوان، canonical و ایندکس فهرست. فقط خود فهرست و صفحه‌های بعدی‌اش ایندکس می‌شوند؛ جستجو و ترکیب
 * فیلترها نه، چون هزاران نشانی تکراری می‌سازند. تک‌دسته به صفحهٔ خودش (/category/…) اشاره می‌کند.
 */
export const getListingMetadata = async ({
  basePath,
  searchParams,
}: Pick<Props, 'basePath' | 'searchParams'>): Promise<Metadata> => {
  const params = parseListingParams(searchParams)
  const facets = await getFacets()
  const only = params.category.length === 1 && countActiveFilters(params) === 1
  const category = only ? facets.categories.find((c) => String(c.id) === params.category[0]) : undefined
  const plain = basePath === '/shop' && !params.q && params.sort === DEFAULT_SORT
  const index = plain && (countActiveFilters(params) === 0 || (Boolean(category) && params.page === 1))
  const title = params.q
    ? `جستجوی «${params.q}»`
    : params.category.length === 1
      ? `خرید ${getListingTitle(params, facets)}`
      : basePath === '/search'
        ? 'جستجوی محصولات'
        : 'فروشگاه'

  const site = await getSite()
  return pageMetadata({
    description: siteConfig.features.vehicles
      ? `محصولات ${site.name} را بر اساس مدل ماشین، دسته‌بندی، برند و قیمت جستجو کنید.`
      : `محصولات ${site.name} را بر اساس دسته‌بندی، برند و قیمت جستجو کنید.`,
    index,
    path: index && category ? categoryHref(category) : listingHref(basePath, params),
    title: params.page > 1 ? `${title} - صفحهٔ ${toPersianDigits(params.page)}` : title,
  })
}

/**
 * فهرست محصولات مشترک /shop و /search؛ کاملاً بر اساس پارامترهای نشانی (قابل اشتراک و SSR).
 * سمت سرور داده را می‌گیرد و شبکهٔ کارت‌ها را می‌سازد؛ فیلترها و نوارها در ListingFrame (کلاینت) هستند.
 */
export const ProductListing = async ({ basePath, searchParams, title: fixedTitle }: Props) => {
  const params = parseListingParams(searchParams)
  const [facets, catalog, { products, total, vehicle }] = await Promise.all([
    getFacets(),
    getVehicleCatalog(),
    getListing(params),
  ])

  const title =
    fixedTitle ??
    getListingTitle(params, facets, basePath === '/search' ? 'جستجوی محصولات' : 'فروشگاه')
  const filtered = countActiveFilters(params) > 0
  const resetHref = listingHref(basePath, clearFilters(params))

  return (
    <ListingFrame
      basePath={basePath}
      catalog={catalog}
      facets={facets}
      params={params}
      title={title}
      total={total}
    >
      {vehicle && (
        <div className="flex items-center gap-3 rounded-2xl bg-brand p-3 text-white lg:p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/15">
            <Icon name="car" size={26} variant="bold" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-white/75">{toPersianDigits(total)} محصول سازگار با</p>
            <p className="truncate font-bold">{vehicle.title}</p>
          </div>
          <Link
            className="flex min-h-11 shrink-0 items-center rounded-full bg-white/15 px-4 text-xs hover:bg-white/25"
            href={listingHref(basePath, { ...params, car: undefined, page: 1 })}
          >
            همهٔ خودروها
          </Link>
        </div>
      )}

      {products.length === 0 ? (
        <ListingEmpty filtered={filtered} query={params.q} resetHref={resetHref} />
      ) : (
        <>
          <ProductGrid products={products} />
          {products.length < total && <LoadMore href={listingHref(basePath, { ...params, page: params.page + 1 })} loaded={products.length} total={total} />}
        </>
      )}
    </ListingFrame>
  )
}

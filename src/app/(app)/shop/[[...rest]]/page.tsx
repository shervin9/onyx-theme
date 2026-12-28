import type { Metadata } from 'next'

import { getListingMetadata, ProductListing } from '@/components/listing/ProductListing'
import { redirectOrNotFound } from '@/lib/redirects'
import React from 'react'

type Args = { params: Promise<{ rest?: string[] }> }

/**
 * فهرست کامل محصولات، بدون فیلتر: برای همه یکی است و در اولین بازدید ساخته و کش می‌شود.
 * نشانی فیلتردار (/shop?…) در next.config به ./filtered می‌رود. پارامتر اختیاری مثل /categories فقط
 * برای ساخته نشدن هنگام build است.
 */
export const generateStaticParams = () => []

export const generateMetadata = (): Promise<Metadata> =>
  getListingMetadata({ basePath: '/shop', searchParams: {} })

export default async function ShopPage({ params }: Args) {
  const { rest } = await params
  if (rest) return redirectOrNotFound(`/shop/${rest.join('/')}`)
  return <ProductListing basePath="/shop" searchParams={{}} />
}

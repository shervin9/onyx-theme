import type { Metadata } from 'next'

import { getListingMetadata, ProductListing } from '@/components/listing/ProductListing'
import type { SearchParams } from '@/components/listing/params'
import React from 'react'

type Props = { searchParams: Promise<SearchParams> }

/** /shop با فیلتر، ترتیب یا صفحهٔ بعد؛ با rewrite در next.config به اینجا می‌رسد و نشانی /shop می‌ماند */
export const generateMetadata = async ({ searchParams }: Props): Promise<Metadata> =>
  getListingMetadata({ basePath: '/shop', searchParams: await searchParams })

export default async function FilteredShopPage({ searchParams }: Props) {
  return <ProductListing basePath="/shop" searchParams={await searchParams} />
}

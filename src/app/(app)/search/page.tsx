import type { Metadata } from 'next'

import { getListingMetadata, ProductListing } from '@/components/listing/ProductListing'
import { parseListingParams, type SearchParams } from '@/components/listing/params'
import { SearchScreen } from '@/components/listing/SearchScreen'
import { getFacets } from '@/components/listing/query'
import React from 'react'

type Props = { searchParams: Promise<SearchParams> }

export const generateMetadata = async ({ searchParams }: Props): Promise<Metadata> =>
  getListingMetadata({ basePath: '/search', searchParams: await searchParams })

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams
  const { q } = parseListingParams(sp)

  if (q) return <ProductListing basePath="/search" searchParams={sp} />

  // بدون عبارت: موبایل صفحهٔ جستجو، دسکتاپ فهرست همهٔ محصولات
  const { categories } = await getFacets()

  return (
    <>
      <div className="lg:hidden">
        <SearchScreen categories={categories} />
      </div>
      <div className="hidden lg:block">
        <ProductListing basePath="/search" searchParams={sp} />
      </div>
    </>
  )
}

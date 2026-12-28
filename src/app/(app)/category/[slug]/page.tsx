import type { Category } from '@/payload-types'
import type { Metadata } from 'next'

import { JsonLd } from '@/components/JsonLd'
import { ProductListing } from '@/components/listing/ProductListing'
import { RichText } from '@/components/RichText'
import { cached, onyx } from '@/lib/onyx'
import { redirectOrNotFound } from '@/lib/redirects'
import { docMetadata } from '@/lib/seo'
import { getSite } from '@/lib/site'
import { getServerSideURL } from '@onyx/core/shared'
import { breadcrumbJsonLd } from '@onyx/sdk/seo'
import React from 'react'

type Args = { params: Promise<{ slug: string }> }

/** هر دسته در اولین بازدید ساخته و کش می‌شود */
export const generateStaticParams = () => []

const categoryBySlug = async (params: Args['params']) => {
  const slug = decodeURIComponent((await params).slug)
  const { docs } = await onyx.data.find<Category>(
    'categories',
    { depth: 1, limit: 1, pagination: false, where: { slug: { equals: slug } } },
    cached('categories', 'media'),
  )
  return docs[0] ?? redirectOrNotFound(`/category/${slug}`)
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const [category, site] = await Promise.all([categoryBySlug(params), getSite()])
  return docMetadata(category, {
    description: `خرید ${category.title} از ${site.name}؛ قیمت روز، مشخصات و موجودی همهٔ مدل‌ها با ارسال به سراسر ایران.`,
    image: category.image,
    path: `/category/${category.slug}`,
    title: `خرید ${category.title}`,
  })
}

/** صفحهٔ دسته: نشانی ثابت برای گوگل، با همان فهرست فروشگاه. هر فیلتر بعدی به /shop?category=… می‌رود. */
export default async function CategoryPage({ params }: Args) {
  const category = await categoryBySlug(params)
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(getServerSideURL(), [
          { href: '/', label: 'خانه' },
          { href: '/shop', label: 'فروشگاه' },
          { label: category.title },
        ])}
      />
      <ProductListing
        basePath="/shop"
        searchParams={{ category: String(category.id) }}
        title={category.title}
      />
      {category.description && (
        <section className="container pb-10">
          <div className="border-t pt-8">
            <RichText className="mx-0" data={category.description} enableGutter={false} />
          </div>
        </section>
      )}
    </>
  )
}

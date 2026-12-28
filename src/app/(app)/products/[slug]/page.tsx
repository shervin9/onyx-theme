import type { Product, Vehicle } from '@/payload-types'
import type { Metadata } from 'next'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { RecentlyViewed } from '@/components/RecentlyViewed'
import { PdpProvider } from '@/components/product/context'
import {
  getProductBySlug,
  getProductReviews,
  hasInstalment,
  mainCategory,
  productImages,
  productInStock,
  productSeo,
  productTrail,
} from '@/components/product/data'
import { plainText, splitFeatures } from '@/components/product/features'
import { MobileBuyBar } from '@/components/product/MobileBuyBar'
import { ProductAppBar } from '@/components/product/ProductAppBar'
import { ProductDetails } from '@/components/product/ProductDetails'
import { ProductGallery } from '@/components/product/ProductGallery'
import { ProductInfo } from '@/components/product/ProductInfo'
import { ProductReviews } from '@/components/product/ProductReviews'
import { RelatedRail, VehicleRail } from '@/components/product/ProductRails'
import { RecordView } from '@/components/product/RecordView'
import { StickyColumn } from '@/components/product/StickyColumn'
import { redirectOrNotFound } from '@/lib/redirects'
import { docMetadata, getSeoSettings, storeSeo } from '@/lib/seo'
import { getSite } from '@/lib/site'
import { breadcrumbJsonLd, productJsonLd } from '@onyx/sdk/seo'
import React, { Suspense } from 'react'

type Args = {
  params: Promise<{ slug: string }>
}

/** هر محصول در اولین بازدید ساخته و کش می‌شود */
export const generateStaticParams = () => []

const productBySlug = async (params: Args['params']) => {
  const slug = decodeURIComponent((await params).slug)
  return (await getProductBySlug(slug)) ?? redirectOrNotFound(`/products/${slug}`)
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const product = await productBySlug(params)
  const [{ llmsTxt }, site] = await Promise.all([getSeoSettings(), getSite()])

  return docMetadata(product, {
    description:
      plainText(product.description, 160) ||
      `خرید ${product.title} از ${site.name}`,
    image: productImages(product)[0],
    index: product._status === 'published',
    markdown: llmsTxt === false ? undefined : `/products/${product.slug}.md`,
    path: `/products/${product.slug}`,
    title: `خرید ${product.title}`,
  })
}

export default async function ProductPage({ params }: Args) {
  const product = await productBySlug(params)
  const [seo, reviews, instalment] = await Promise.all([
    getSeoSettings(),
    getProductReviews(product.id),
    hasInstalment(),
  ])
  const store = await storeSeo(seo)
  const trail = productTrail(product)

  const images = productImages(product)
  const outOfStock = !productInStock(product)
  const category = mainCategory(product)
  const related = (product.relatedProducts ?? []).filter(
    (p): p is Product => typeof p === 'object' && p !== null,
  )
  const fitVehicle = product.fitment?.universal
    ? undefined
    : product.fitment?.vehicles?.find((v): v is Vehicle => typeof v === 'object' && v !== null)
  const { description, features } = splitFeatures(product.description)

  return (
    <PdpProvider product={product}>
      <JsonLd data={productJsonLd(productSeo(product, reviews), store)} />
      <JsonLd data={breadcrumbJsonLd(store.url, trail)} />
      <RecordView id={product.id} />
      <ProductAppBar title={product.title} />

      <div className="lg:mx-auto lg:max-w-[1424px] lg:px-8 lg:pt-6">
        <Breadcrumbs className="mb-5 hidden lg:block" items={trail} />

        <div className="flex flex-col lg:grid lg:grid-cols-[420px_minmax(0,1fr)] lg:items-start lg:gap-x-12 lg:gap-y-10">
          {/* موبایل: تصویر تمام‌عرض بالای اطلاعات */}
          <div className="lg:hidden">
            <ProductGallery
              images={images}
              outOfStock={outOfStock}
              title={product.title}
              view="mobile"
            />
          </div>

          {/* ستون اطلاعات — در RTL سمت راست، چسبان زیر هدر */}
          <StickyColumn className="px-4 pb-6 pt-5 sm:px-6 lg:sticky lg:top-[136px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start lg:p-0">
            <ProductInfo
              instalment={instalment}
              product={product}
              returnDays={seo.returnDays}
              reviews={reviews}
            />
          </StickyColumn>

          <div className="hidden lg:col-start-2 lg:row-start-1 lg:block">
            <ProductGallery
              images={images}
              outOfStock={outOfStock}
              title={product.title}
              view="desktop"
            />
          </div>

          <div className="px-4 sm:px-6 lg:col-start-2 lg:row-start-2 lg:px-0 lg:pt-0">
            <ProductDetails description={description} features={features} product={product} reviews={Boolean(reviews)} />
            <ProductReviews productId={product.id} productTitle={product.title} reviews={reviews} />
          </div>
        </div>
      </div>

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : null}

      <Suspense fallback={null}>
        <RelatedRail category={category} productId={product.id} related={related} />
      </Suspense>

      {fitVehicle && (
        <Suspense fallback={null}>
          <VehicleRail productId={product.id} vehicle={fitVehicle} />
        </Suspense>
      )}

      <RecentlyViewed excludeId={product.id} />

      <div aria-hidden className="h-10 lg:h-16" />

      <MobileBuyBar />
    </PdpProvider>
  )
}

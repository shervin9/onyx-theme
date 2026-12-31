import type { Metadata } from 'next'

import { phoneList } from '@onyx/core/shared'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { JsonLd } from '@/components/JsonLd'
import { redirectOrNotFound } from '@/lib/redirects'
import { docMetadata, getSeoSettings, pageMetadata, storeSeo } from '@/lib/seo'
import { getSite } from '@/lib/site'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { storeJsonLd } from '@onyx/sdk/seo'
import { draftMode } from 'next/headers'
import { cached, onyx, onyxAsUser } from '@/lib/onyx'
import { homeStaticData } from '@onyx-store/starter/home-static'
import React from 'react'

import type { Page } from '@/payload-types'

type Args = {
  params: Promise<{
    slug?: string[]
  }>
}

/**
 * صفحهٔ اول و صفحه‌های پنل در یک مسیر، تا هر دو در اولین بازدید ساخته و کش شوند (نه هنگام build که
 * بک‌اند نیست). با هر تغییر در پنل، تگ داده‌ها صفحه را هم منقضی می‌کند.
 */
export const generateStaticParams = () => []

const slugOf = async (params: Args['params']) => {
  const { slug = ['home'] } = await params
  // صفحه‌های پنل یک‌بخشی‌اند؛ /a/b صفحه‌ای ندارد
  return slug.length === 1 ? decodeURIComponent(slug[0]!) : null
}

/** مسیر درخواست‌شده؛ نشانی‌های سایت قبلی (مثل /product/x) هم به همین صفحه می‌رسند */
const pathOf = async (params: Args['params']) => `/${((await params).slug ?? []).join('/')}`

export default async function Page({ params }: Args) {
  const slug = await slugOf(params)
  if (!slug) return redirectOrNotFound(await pathOf(params))

  let page = await queryPageBySlug({
    slug,
  })

  // نصب تازه بدون seed: صفحهٔ اول نمونه تا سایت خالی نماند
  if (!page && slug === 'home') {
    page = homeStaticData() as Page
  }

  if (!page) return redirectOrNotFound(await pathOf(params))

  const { hero, layout } = page
  const home = slug === 'home'
  const site = await getSite()
  const [settings, shop] = home
    ? await Promise.all([getSeoSettings(), getCachedGlobal('shop-settings')()])
    : []

  return (
    <article
      className={
        home || ['heroSlider', 'vehicleFinder'].includes(layout?.[0]?.blockType ?? '')
          ? undefined
          : 'py-8 lg:py-14 [&>div:first-of-type]:pt-0'
      }
    >
      {settings && (
        <JsonLd data={storeJsonLd({ ...(await storeSeo(settings)), phone: phoneList(shop?.supportPhone)[0]?.label })} />
      )}
      {/* تیتر اسلایدها h2 است و با هر اسلاید عوض می‌شود؛ صفحه یک h1 ثابت برای گوگل و صفحه‌خوان دارد */}
      {(!hero?.type || hero.type === 'none') && (
        <h1 className="sr-only">
          {home ? site.title : page.title}
        </h1>
      )}
      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const slug = await slugOf(params)
  const page = slug ? await queryPageBySlug({ slug }) : null
  if (slug === 'home') {
    const site = await getSite()
    return pageMetadata({
      description: page?.meta?.description,
      image: page?.meta?.image,
      path: '/',
      title: page?.meta?.title || site.title,
    })
  }
  if (!page) return redirectOrNotFound(await pathOf(params))

  return docMetadata(page, { path: `/${page.slug}` })
}

const queryPageBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const client = draft ? await onyxAsUser() : onyx
  const result = await client.data.find<Page>(
    'pages',
    {
      draft,
      limit: 1,
      pagination: false,
      where: {
        and: [{ slug: { equals: slug } }, ...(draft ? [] : [{ _status: { equals: 'published' } }])],
      },
    },
    draft ? { cache: 'no-store' } : cached('pages', 'media', 'products', 'categories', 'forms'),
  )

  return result.docs?.[0] || null
}

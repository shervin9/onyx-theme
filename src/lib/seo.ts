import type { Campaign, Category, Media, Page, Product, SeoSetting } from '@/payload-types'
import type { Metadata } from 'next'

import { getSite } from '@/lib/site'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getServerSideURL } from '@onyx/core/shared'
import { OnyxError } from '@onyx/sdk'

/** انتخاب‌های «سئو و هوش مصنوعی» پنل؛ با موتوری که هنوز این بخش را ندارد، پیش‌فرض‌ها */
export const getSeoSettings = async (): Promise<Partial<SeoSetting>> => {
  try {
    return await getCachedGlobal('seo-settings')()
  } catch (error) {
    if (error instanceof OnyxError) return {}
    throw error
  }
}

/** هویت فروشگاه برای سازنده‌های `@onyx/sdk/seo` */
export const storeSeo = async (settings: Partial<SeoSetting>) => {
  const { assets, description, name } = await getSite()
  return {
    description,
    logo: assets.appIcon,
    name,
    returnDays: settings.returnDays,
    social: settings.social,
    url: getServerSideURL(),
  }
}

const media = (value: unknown) =>
  value && typeof value === 'object' && (value as Media).url ? (value as Media) : undefined

type PageMeta = {
  description?: null | string
  image?: Media | null | number
  /** false: ایندکس نشود ولی لینک‌هایش دنبال شود */
  index?: boolean
  /** نشانی نسخهٔ Markdown همین صفحه */
  markdown?: string
  /** مسیر یکتای صفحه؛ canonical و og:url */
  path: string
  title: string
}

/** متادیتای هر صفحهٔ عمومی از یک جا: عنوان، canonical، کارت اشتراک‌گذاری و ایندکس */
export const pageMetadata = async ({
  description,
  image,
  index = true,
  markdown,
  path,
  title,
}: PageMeta): Promise<Metadata> => {
  const site = await getSite()
  const picture = media(image)
  return {
    alternates: {
      canonical: path,
      ...(markdown ? { types: { 'text/markdown': markdown } } : {}),
    },
    description: description || site.description,
    openGraph: mergeOpenGraph(site, {
      description: description || site.description,
      images: picture
        ? [
            {
              alt: picture.alt,
              height: picture.height ?? undefined,
              url: picture.url!,
              width: picture.width ?? undefined,
            },
          ]
        : undefined,
      title,
      url: path,
    }),
    robots: { follow: true, index },
    // عنوان پنل معمولاً نام فروشگاه را دارد؛ قالب «… | نام» آن را دوباره اضافه نکند
    title: title.includes(site.name) ? { absolute: title } : title,
  }
}

/** متادیتای سندی که تب سئو دارد */
export const docMetadata = (
  doc: Pick<Campaign | Category | Page | Product, 'meta' | 'title'>,
  options: Omit<PageMeta, 'title'> & { title?: string },
) =>
  pageMetadata({
    ...options,
    description: doc.meta?.description || options.description,
    image: media(doc.meta?.image) ?? options.image,
    title: doc.meta?.title || options.title || doc.title,
  })

import type { Campaign, Media, Product } from '@/payload-types'
import type { Where } from '@onyx/sdk'

import { cached, onyx } from '@/lib/onyx'
import { relationId } from '@onyx/core/shared'
import { normalizePersianText } from '@onyx/core/persian'
import { PRODUCT_CARD_SELECT, type ProductCard, toCard } from '@/lib/products'

/** محصول سبک برای کارت‌ها؛ fitment.vehicles به شناسه‌ها خلاصه شده تا فیلتر سمت مرورگر ساده باشد. */
export type CampaignProduct = Omit<ProductCard, 'fitment'> & {
  fitment: { universal: boolean; vehicles: number[] }
}

export type CampaignKit = {
  description?: string
  id: string
  products: CampaignProduct[]
  title: string
}

export type CampaignData = {
  campaign: Campaign
  /** گروه‌های کیت به ترتیب پنل؛ گروه‌های خالی هم می‌مانند (صفحه خودش پنهانشان می‌کند) */
  kits: CampaignKit[]
  /** کالاهای کمپین که در هیچ گروهی نیامده‌اند */
  rest: CampaignProduct[]
  /** همهٔ کالاهای یکتای کمپین (کیت‌ها + بقیه) */
  all: CampaignProduct[]
}

const ids = (list: unknown[] | null | undefined) =>
  (list ?? []).map(relationId).filter((v): v is number => typeof v === 'number')

/** زمان گرد‌شده به دقیقه، تا کوئری‌های زمان‌دار در همان دقیقه از کش خوانده شوند */
const minuteNow = () => new Date(Math.floor(Date.now() / 60_000) * 60_000)

/** شرط «فعال و داخل بازهٔ زمانی» */
export const activeCampaignWhere = (now = minuteNow()): Where => ({
  and: [
    { active: { equals: true } },
    { or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: now.toISOString() } }] },
    { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than: now.toISOString() } }] },
  ],
})

/** کمپین فعال با این slug؛ خارج از بازه یا غیرفعال → null */
export const getActiveCampaignBySlug = async (slug: string): Promise<Campaign | null> => {
  const res = await onyx.data.find<Campaign>(
    'campaigns',
    {
      depth: 1,
      limit: 1,
      pagination: false,
      where: { and: [{ slug: { equals: slug } }, activeCampaignWhere()] },
    },
    cached('campaigns', 'media'),
  )
  return res.docs[0] ?? null
}

/** جدیدترین کمپین فعال (یا کمپین مشخص‌شده، اگر فعال باشد) */
export const getActiveCampaign = async (id?: number | null): Promise<Campaign | null> => {
  const res = await onyx.data.find<Campaign>(
    'campaigns',
    {
      depth: 1,
      limit: 1,
      pagination: false,
      sort: '-startsAt',
      where: id ? { and: [{ id: { equals: id } }, activeCampaignWhere()] } : activeCampaignWhere(),
    },
    cached('campaigns', 'media'),
  )
  return res.docs[0] ?? null
}

const slim = (p: Partial<Product> & { id: number }): CampaignProduct => ({
  compareAtPrice: p.compareAtPrice ?? null,
  enableVariants: p.enableVariants ?? null,
  fitment: {
    universal: Boolean(p.fitment?.universal),
    vehicles: ids(p.fitment?.vehicles as unknown[]),
  },
  gallery: (p.gallery ?? []).slice(0, 1).map((g) => ({ ...g, image: g.image as Media | number })),
  id: p.id,
  inventory: p.inventory ?? null,
  manufacturer: p.manufacturer ?? null,
  priceInIRT: p.priceInIRT ?? null,
  slug: p.slug ?? '',
  title: p.title ?? '',
  // موجودی و قیمت کالای تنوع‌دار از تنوع‌ها می‌آید
  variants: toCard(p).variants,
})

/** کالاهای کمپین: انتخاب دستی + قوانین، و گروه‌های کیت (دستی به ترتیب، یا بر اساس دسته). */
export const getCampaignData = async (campaign: Campaign): Promise<CampaignData> => {
  const find = async (where: Where[], limit = 100) => {
    const res = await onyx.data.find<Product>(
      'products',
      {
        depth: 1,
        limit,
        pagination: false,
        populate: { variants: { inventory: true, priceInIRT: true } },
        select: PRODUCT_CARD_SELECT,
        sort: '-createdAt',
        where: { and: [{ _status: { equals: 'published' } }, ...where] },
      },
      cached('products', 'media', 'variants'),
    )
    return res.docs.map((d) => slim(d as Partial<Product> & { id: number }))
  }

  const byIds = async (list: number[]) => {
    if (!list.length) return []
    const docs = await find([{ id: { in: list } }], list.length)
    const map = new Map(docs.map((d) => [d.id, d]))
    return list.map((id) => map.get(id)).filter((d): d is CampaignProduct => Boolean(d))
  }

  const ruleCategories = ids(campaign.rules?.categories as unknown[])
  const keyword = campaign.rules?.keyword ? normalizePersianText(campaign.rules.keyword).trim() : ''
  const ruleWhere: Where[] = []
  if (ruleCategories.length) ruleWhere.push({ categories: { in: ruleCategories } })
  if (keyword) ruleWhere.push({ title: { like: keyword } })

  const [manual, ruled, kits] = await Promise.all([
    byIds(ids(campaign.products as unknown[])),
    ruleWhere.length ? find(ruleWhere, campaign.limit ?? 60) : Promise.resolve([]),
    Promise.all(
      (campaign.kits ?? []).map(async (kit, i): Promise<CampaignKit> => {
        const cats = ids(kit.categories as unknown[])
        const products =
          kit.source === 'category'
            ? cats.length
              ? await find([{ categories: { in: cats } }], 60)
              : []
            : await byIds(ids(kit.items as unknown[]))
        return {
          description: kit.description ?? undefined,
          id: kit.id ?? String(i),
          products,
          title: kit.title,
        }
      }),
    ),
  ])

  const inKits = new Set(kits.flatMap((k) => k.products.map((p) => p.id)))
  const seen = new Set<number>()
  const rest = [...manual, ...ruled].filter((p) => {
    if (inKits.has(p.id) || seen.has(p.id)) return false
    seen.add(p.id)
    return true
  })

  const all = new Map<number, CampaignProduct>()
  for (const p of [...kits.flatMap((k) => k.products), ...rest]) all.set(p.id, p)

  return { all: [...all.values()], campaign, kits, rest }
}

export type CampaignNavLink = { label: string; season: Campaign['season']; slug: string }

/** لینک برجستهٔ منو برای جدیدترین کمپین فعال (کوئری سبک) */
export const getActiveCampaignLink = async (): Promise<CampaignNavLink | null> => {
  const res = await onyx.data.find<Campaign>(
    'campaigns',
    {
      depth: 0,
      limit: 1,
      pagination: false,
      select: { navLabel: true, season: true, slug: true, title: true },
      sort: '-startsAt',
      where: activeCampaignWhere(),
    },
    cached('campaigns', 'media'),
  )
  const c = res.docs[0]
  return c?.slug ? { label: c.navLabel || c.title, season: c.season, slug: c.slug } : null
}

import type { Category, Media } from '@/payload-types'

import { cached, onyx } from './onyx'

export type CategoryLink = Pick<Category, 'customIcon' | 'icon' | 'id' | 'slug' | 'title'>
export type CategoryTile = CategoryLink & { image?: Media | null | number }

/** تگ کش دسته‌ها (همان نام کالکشن) */
export const CATEGORIES_TAG = 'categories'

const QUERY = { limit: 200, pagination: false, sort: 'sortOrder' } as const

/** همهٔ دسته‌ها به ترتیب نمایش (عنوان و آیکون)؛ با هر تغییر دسته در پنل تازه می‌شود */
export const getCategories = async () => {
  const { docs } = await onyx.data.find<CategoryLink>(
    'categories',
    {
      ...QUERY,
      depth: 1,
      populate: { media: { filename: true, url: true } },
      select: { customIcon: true, icon: true, slug: true, title: true },
    },
    cached(CATEGORIES_TAG, 'media'),
  )
  return docs
}

/** همان دسته‌ها با عکس، برای شبکهٔ صفحهٔ اول و صفحهٔ دسته‌بندی‌ها */
export const getCategoryTiles = async () => {
  const { docs } = await onyx.data.find<CategoryTile>(
    'categories',
    { ...QUERY, depth: 1, select: { customIcon: true, icon: true, image: true, slug: true, title: true } },
    cached(CATEGORIES_TAG, 'media'),
  )
  return docs
}

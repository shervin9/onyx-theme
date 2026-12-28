import type { CategoryGridBlock as Props } from '@/payload-types'

import { CategoryTiles } from '@/components/CategoryTiles'
import { SectionHeading } from '@/components/SectionHeading'
import { getCategoryTiles, type CategoryTile } from '@/lib/categories'
import { relationId } from '@onyx/core/shared'
import React from 'react'

/** دسته‌ها در صفحهٔ اول؛ بدون انتخاب دستی، هشت دستهٔ اول به ترتیب نمایش */
export const CategoryGridBlock: React.FC<Props> = async ({ heading, items }) => {
  const all = await getCategoryTiles()
  // دستهٔ حذف‌شده یا پنهان در فهرست نیست و کنار گذاشته می‌شود
  const picked = (items ?? [])
    .map(({ category }) => all.find((c) => category && c.id === relationId(category)))
    .filter((c): c is CategoryTile => Boolean(c))
  const categories = picked.length ? picked : all.slice(0, 8)
  if (!categories.length) return null

  return (
    <section className="container section-gap">
      <SectionHeading title={heading ?? 'دسته‌بندی‌ها'} />
      <CategoryTiles categories={categories} />
    </section>
  )
}

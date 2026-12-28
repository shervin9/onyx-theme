import type { CategoryTile } from '@/lib/categories'

import { CategoryIcon } from '@/components/icons/CategoryIcon'
import { Media } from '@/components/Media'
import { categoryHref } from '@/lib/categoryHref'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React from 'react'

/** دسته‌ها: یک ردیف خانهٔ کوچک با عکس و نام (موبایل سه یا چهارتایی). تا وقتی هیچ دسته‌ای عکس ندارد، فهرست متنی ساده نشان داده می‌شود. */
export const CategoryTiles = ({ categories }: { categories: CategoryTile[] }) => {
  const photos = categories.some((c) => c.image && typeof c.image === 'object')

  if (!photos)
    return (
      <ul className="grid grid-cols-2 gap-x-6 border-t lg:grid-cols-4">
        {categories.map((c) => (
          <li className="border-b" key={c.id}>
            <Link
              className="flex min-h-14 items-center gap-3 py-3 font-bold transition-colors hover:text-brand-text"
              href={categoryHref(c)}
            >
              <CategoryIcon category={c} className="shrink-0 text-muted-foreground" size={22} />
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    )

  return (
    <div className="shelf">
      <ul
        className={cn(
          '-mb-px -me-px grid lg:grid-cols-(--columns)',
          // موبایل: ردیف آخر تک‌خانه نماند
          [3, 5, 6, 9].includes(categories.length) ? 'grid-cols-3' : 'grid-cols-4',
        )}
        style={
          {
            '--columns': `repeat(${Math.min(categories.length, 8)}, minmax(0, 1fr))`,
          } as React.CSSProperties
        }
      >
        {categories.map((c) => (
          <li className="border-b border-e" key={c.id}>
            <Link
              className="group flex h-full flex-col items-center px-1.5 pb-3 pt-2 text-center focus-visible:ring-inset focus-visible:ring-offset-0 sm:px-3 sm:pb-5 sm:pt-4"
              href={categoryHref(c)}
            >
              <span className="packshot block aspect-square w-full max-w-32 rounded-lg">
                {c.image && typeof c.image === 'object' ? (
                  <Media className="absolute inset-0" fill resource={c.image} size="128px" />
                ) : (
                  <CategoryIcon
                    category={c}
                    className="absolute inset-0 m-auto text-neutral-500"
                    size={32}
                  />
                )}
              </span>
              <span className="mt-1.5 text-balance text-xs font-medium leading-5 underline-offset-4 group-hover:underline sm:mt-3 sm:text-sm">
                {c.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

'use client'

import type { Product } from '@/payload-types'

import { Icon } from '@/components/icons/Icon'
import { ProductGridItem } from '@/components/ProductGridItem'
import { cn } from '@/utilities/cn'
import React, { useEffect, useRef, useState } from 'react'

/** موبایل دو خانه و گوشهٔ سومی، دسکتاپ دقیقاً چهار یا پنج خانه در عرض */
const ITEM =
  'shrink-0 snap-start border-e w-[44%] min-w-[150px] sm:w-[30%] lg:w-1/4 xl:w-1/5'

/** ریل افقی محصولات با scroll-snap بومی (بدون کتابخانه)؛ فلش‌ها فقط در دسکتاپ و وقتی ادامه دارد */
export const ProductRail = ({ products }: { products: Partial<Product>[] }) => {
  const list = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(true)

  useEffect(() => {
    const el = list.current
    if (!el) return
    const update = () => {
      // در RTL مقدار scrollLeft در ابتدا صفر و با اسکرول منفی می‌شود
      const scrolled = Math.abs(el.scrollLeft)
      const max = el.scrollWidth - el.clientWidth
      setAtStart(scrolled < 4)
      setAtEnd(max < 4 || scrolled > max - 4)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const scroll = (dir: 1 | -1) =>
    list.current?.scrollBy({ behavior: 'smooth', left: dir * list.current.clientWidth })

  const arrow =
    'absolute top-[36%] z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-card ring-1 ring-border transition-opacity hover:bg-accent lg:grid disabled:pointer-events-none disabled:opacity-0'

  return (
    <div className="relative">
      <button aria-label="قبلی" className={cn(arrow, '-start-5')} disabled={atStart} onClick={() => scroll(1)} type="button">
        <Icon name="chevron-right" size={20} />
      </button>
      <div className="shelf">
        <ul className="no-scrollbar -me-px flex snap-x snap-mandatory overflow-x-auto" ref={list}>
          {products.map((product) => (
            <li className={ITEM} key={product.id}>
              <ProductGridItem product={product} />
            </li>
          ))}
        </ul>
      </div>
      <button aria-label="بعدی" className={cn(arrow, '-end-5')} disabled={atEnd} onClick={() => scroll(-1)} type="button">
        <Icon name="chevron-left" size={20} />
      </button>
    </div>
  )
}

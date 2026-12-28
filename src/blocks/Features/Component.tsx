import type { FeaturesBlock as Props } from '@/payload-types'

import { cn } from '@/utilities/cn'
import React from 'react'

const columns: Record<number, string> = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-2 lg:grid-cols-5',
  6: 'grid-cols-3 lg:grid-cols-6',
}

/** شرایط خرید: یک نوار باریک متنی؛ جای خوبش درست زیر بنر اصلی است. موبایل فقط تیترها را نشان می‌دهد. */
export const FeaturesBlock: React.FC<Props> = ({ items }) => {
  if (!items?.length) return null

  return (
    <section className="border-b">
      <div className="container">
        <ul
          className={cn(
            'grid gap-y-4 py-4 sm:py-5',
            items.length > 3 ? 'lg:divide-x' : 'divide-x',
            columns[items.length],
          )}
        >
          {items.map(({ id, text, title }) => (
            <li className="px-2 text-center sm:px-6" key={id}>
              <p className="text-balance text-xs font-bold leading-5 sm:text-sm">{title}</p>
              {text && <p className="mt-0.5 hidden text-xs leading-5 text-muted-foreground sm:block">{text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

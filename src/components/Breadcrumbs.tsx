import { Icon } from '@/components/icons/Icon'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React from 'react'

/** مسیر صفحه (خانه › فروشگاه › …)؛ آخرین مورد بدون لینک و صفحهٔ فعلی است */
export const Breadcrumbs = ({
  className,
  items,
}: {
  className?: string
  items: { href?: string; label: string }[]
}) => (
  <nav aria-label="مسیر" className={className}>
    <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
      {items.map((item, i) => {
        const last = i === items.length - 1
        return (
          <React.Fragment key={`${item.label}-${i}`}>
            {i > 0 && (
              <li aria-hidden>
                <Icon name="chevron-left" size={14} />
              </li>
            )}
            <li
              aria-current={last ? 'page' : undefined}
              className={cn(last && 'max-w-[40ch] truncate text-foreground')}
            >
              {item.href && !last ? (
                <Link className="hover:text-brand-text" href={item.href}>
                  {item.label}
                </Link>
              ) : (
                item.label
              )}
            </li>
          </React.Fragment>
        )
      })}
    </ol>
  </nav>
)

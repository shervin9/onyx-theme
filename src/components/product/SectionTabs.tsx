'use client'

import { cn } from '@/utilities/cn'
import React, { useEffect, useState } from 'react'

/** ارتفاع نوار بالا (AppBar موبایل) + خود نوار زبانه‌ها */
const OFFSET = 56 + 52

/**
 * نوار زبانه‌های چسبان موبایل («مشخصات»، «معرفی»، «سازگاری»):
 * لمس هر زبانه به بخش مربوط اسکرول می‌کند و زبانهٔ فعال با اسکرول دنبال می‌شود.
 */
export const SectionTabs = ({ tabs }: { tabs: { id: string; label: string }[] }) => {
  const [active, setActive] = useState(tabs[0]?.id)

  useEffect(() => {
    const onScroll = () => {
      let current = tabs[0]?.id
      for (const tab of tabs) {
        const el = document.getElementById(tab.id)
        if (el && el.getBoundingClientRect().top - OFFSET <= 24) current = tab.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [tabs])

  if (tabs.length < 2) return null

  const go = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    window.scrollTo({
      behavior: 'smooth',
      top: el.getBoundingClientRect().top + window.scrollY - OFFSET + 1,
    })
  }

  return (
    <nav
      aria-label="بخش‌های صفحهٔ محصول"
      className="sticky top-14 z-30 -mx-4 border-y bg-background px-4 sm:-mx-6 sm:px-6 lg:hidden"
    >
      <ul className="no-scrollbar flex gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <li className="shrink-0" key={tab.id}>
            <a
              aria-current={active === tab.id ? 'location' : undefined}
              className={cn(
                'relative flex h-[52px] items-center px-3 text-sm font-bold transition-colors',
                active === tab.id ? 'text-brand-text' : 'text-muted-foreground',
              )}
              href={`#${tab.id}`}
              onClick={(e) => {
                e.preventDefault()
                go(tab.id)
              }}
            >
              {tab.label}
              <span
                className={cn(
                  'absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-brand transition-opacity',
                  active === tab.id ? 'opacity-100' : 'opacity-0',
                )}
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

'use client'

import type { CategoryLink } from '@/lib/categories'

import { AppBar } from '@/components/AppBar'
import { SearchSuggestions } from '@/components/Header/SearchBar'
import { Icon } from '@/components/icons/Icon'
import { addRecentSearch, clearRecentSearches, getRecentSearches } from '@/lib/recentSearches'
import { siteConfig } from '@/site.config'
import { useRouter } from 'next/navigation'
import React, { useMemo, useState, useSyncExternalStore } from 'react'

/** عبارت‌های پرجستجوی لوازم خودرو؛ فروشگاه‌های دیگر دسته‌ها و جستجوهای اخیر را می‌بینند. */
const POPULAR_TERMS = siteConfig.features.vehicles
  ? ['روکش صندلی', 'کف‌پوش', 'ضبط', 'دوربین دنده عقب', 'لامپ', 'ردیاب', 'واکس', 'باتری']
  : []

const recentListeners = new Set<() => void>()

const subscribeRecent = (onChange: () => void) => {
  recentListeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    recentListeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** نسخهٔ رشته‌ای جستجوهای اخیر؛ رشته پایدار است و useSyncExternalStore را بی‌دلیل رندر نمی‌کند. */
const getRecentSnapshot = () => JSON.stringify(getRecentSearches())
const getRecentServerSnapshot = () => '[]'

/**
 * صفحهٔ جستجوی موبایل (بدون عبارت): AppBar با کادر جستجوی فوکوس‌شده، جستجوهای اخیر،
 * دسته‌بندی‌های پرطرفدار و چیپ‌های «جستجوهای پرطرفدار».
 */
export const SearchScreen = ({ categories }: { categories: CategoryLink[] }) => {
  const router = useRouter()
  const [value, setValue] = useState('')
  const recentRaw = useSyncExternalStore(subscribeRecent, getRecentSnapshot, getRecentServerSnapshot)
  const recent = useMemo<string[]>(() => JSON.parse(recentRaw), [recentRaw])

  const submit = (q: string) => {
    const term = q.trim()
    if (!term) return
    addRecentSearch(term)
    router.push(`/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <>
      <AppBar
        fallbackHref="/"
        title={
          <form
            className="relative"
            onSubmit={(e) => {
              e.preventDefault()
              submit(value)
            }}
            role="search"
          >
            <Icon
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              name="search"
              size={20}
            />
            <input
              aria-label="جستجوی محصول"
              autoComplete="off"
              autoFocus
              className="h-10 w-full rounded-xl bg-muted ps-10 pe-3 text-base font-normal outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
              enterKeyHint="search"
              name="q"
              onChange={(e) => setValue(e.target.value)}
              placeholder="جستجو در محصولات، کد کالا یا برند..."
              type="search"
              value={value}
            />
          </form>
        }
      />

      <div className="container flex flex-col gap-6 py-5">
        <SearchSuggestions
          categories={categories}
          onClear={() => {
            clearRecentSearches()
            recentListeners.forEach((notify) => notify())
          }}
          onPick={submit}
          recent={recent}
        />

        {POPULAR_TERMS.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-sm font-bold">
              <Icon name="sparkles" size={18} />
              جستجوهای پرطرفدار
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_TERMS.map((term) => (
                <button
                  className="min-h-11 rounded-full bg-card px-4 text-sm ring-1 ring-border hover:bg-brand-soft hover:text-brand-text"
                  key={term}
                  onClick={() => submit(term)}
                  type="button"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

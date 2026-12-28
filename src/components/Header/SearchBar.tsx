'use client'

import { categoryHref } from '@/lib/categoryHref'
import type { CategoryLink } from '@/lib/categories'

import { Icon } from '@/components/icons/Icon'
import { addRecentSearch, clearRecentSearches, getRecentSearches } from '@/lib/recentSearches'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

/**
 * جستجوی دسکتاپ با پنل پیشنهاد: جستجوهای اخیر + دسته‌بندی‌های پرطرفدار.
 * (در موبایل همین محتوا در صفحهٔ /search نمایش داده می‌شود.)
 */
export const SearchBar = ({
  autoFocus,
  categories,
  className,
}: {
  autoFocus?: boolean
  categories: CategoryLink[]
  className?: string
}) => {
  const router = useRouter()
  const params = useSearchParams()
  const [value, setValue] = useState(params.get('q') ?? '')
  const [open, setOpen] = useState(false)
  const [recent, setRecent] = useState<string[]>([])
  const wrapper = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const submit = (q: string) => {
    const term = q.trim()
    if (!term) return
    addRecentSearch(term)
    setOpen(false)
    router.push(`/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <form
      className={cn('relative', className)}
      onSubmit={(e) => {
        e.preventDefault()
        submit(value)
      }}
      ref={wrapper}
      role="search"
    >
      <Icon className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" name="search" size={20} />
      <input
        aria-label="جستجوی محصول"
        autoComplete="off"
        autoFocus={autoFocus}
        className={cn(
          'h-11 w-full rounded-xl border border-input bg-card ps-11 pe-4 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-brand focus:bg-card lg:text-sm',
          open && 'rounded-b-none border-border bg-card',
        )}
        enterKeyHint="search"
        name="q"
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => {
          setRecent(getRecentSearches())
          setOpen(true)
        }}
        placeholder="نام کالا، برند یا کد کالا"
        type="search"
        value={value}
      />

      {open && (
        <div className="absolute inset-x-0 top-full z-50 rounded-b-2xl border border-t-0 bg-card p-4 shadow-lg">
          <SearchSuggestions
            categories={categories}
            onClear={() => {
              clearRecentSearches()
              setRecent([])
            }}
            onPick={submit}
            recent={recent}
          />
        </div>
      )}
    </form>
  )
}

export const SearchSuggestions = ({
  categories,
  onClear,
  onPick,
  recent,
}: {
  categories: CategoryLink[]
  onClear: () => void
  onPick: (q: string) => void
  recent: string[]
}) => (
  <div className="flex flex-col gap-5">
    {recent.length > 0 && (
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-bold">
            جستجوهای اخیر
          </p>
          <button className="text-xs text-muted-foreground hover:text-destructive-foreground" onClick={onClear} type="button">
            پاک کردن
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {recent.map((q) => (
            <button
              className="rounded-lg bg-muted px-3 py-1.5 text-sm hover:bg-brand-soft hover:text-brand-text"
              key={q}
              onClick={() => onPick(q)}
              type="button"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    )}

    <div>
      <p className="mb-2 text-sm font-bold">
        دسته‌ها
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {categories.slice(0, 8).map((c) => (
          <Link
            className="flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm hover:bg-accent"
            href={categoryHref(c)}
            key={c.id}
          >
            {c.title}
          </Link>
        ))}
      </div>
    </div>
  </div>
)

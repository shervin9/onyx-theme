'use client'

import type { VehicleCatalog } from '@/lib/vehicles'

import { AppBar, AppBarAction } from '@/components/AppBar'
import { Icon } from '@/components/icons/Icon'
import { sorting } from '@/lib/constants'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { Badge, Button, Select } from '@kashi-ui/react'
import { useRouter } from 'next/navigation'
import React, { useLayoutEffect, useOptimistic, useRef, useState, useTransition } from 'react'

import { ActiveChips } from './ActiveChips'
import { ListingProvider } from './context'
import { FilterModal } from './FilterModal'
import { FilterPanel } from './FilterPanel'
import { countActiveFilters, listingHref, type ListingParams } from './params'
import type { ListingFacets } from './query'
import { ShareAction } from './ShareAction'
import { SortSheet } from './SortSheet'

/**
 * فهرست کش‌شده (/shop، /category/…) و فهرست فیلتردار دو مسیر جدا هستند، پس این پوسته با اولین فیلتر
 * از نو ساخته می‌شود و Next هم صفحه را به بالا می‌برد. پنجرهٔ فیلتر موبایل و جای صفحه برای همان
 * ناوبری اینجا می‌مانند (فقط در مرورگر).
 */
let carried: { filtersOpen: boolean; until: number; y: number } | null = null
const carry = (filtersOpen: boolean) => {
  carried = { filtersOpen, until: Date.now() + 10_000, y: window.scrollY }
}
const peekCarried = () => (carried && Date.now() < carried.until ? carried : null)
const clearCarried = () => {
  carried = null
}

type Props = {
  basePath: string
  catalog: VehicleCatalog
  children: React.ReactNode
  facets: ListingFacets
  params: ListingParams
  title: string
  total: number
}

/**
 * پوستهٔ کلاینتی فهرست: AppBar و نوار فیلتر/مرتب‌سازی موبایل، سایدبار و نوار ابزار دسکتاپ.
 * هر تغییر فیلتر نشانی را با router.replace عوض می‌کند و سرور دوباره فهرست را می‌سازد؛
 * مقدار `params` فوراً (خوش‌بینانه) به‌روز می‌شود تا چک‌باکس‌ها کند نشوند.
 */
export const ListingFrame = ({ basePath, catalog, children, facets, params: serverParams, title, total }: Props) => {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [params, setParams] = useOptimistic(serverParams, (_current, next: ListingParams) => next)
  const [filtersOpen, setFiltersOpen] = useState(() => peekCarried()?.filtersOpen ?? false)
  const [sortOpen, setSortOpen] = useState(false)

  const navigate = (patch: Partial<ListingParams>) => {
    const next = { ...params, page: 1, ...patch }
    carry(filtersOpen)
    startTransition(() => {
      setParams(next)
      router.replace(listingHref(basePath, next), { scroll: false })
    })
  }

  const mounted = useRef(false)
  useLayoutEffect(() => {
    const y = mounted.current ? undefined : peekCarried()?.y
    mounted.current = true
    clearCarried()
    // microtask: بعد از اسکرول خود Next در همین commit و پیش از نقاشی صفحه
    if (y) queueMicrotask(() => window.scrollTo({ behavior: 'instant', top: y }))
  }, [serverParams])

  const active = countActiveFilters(params)
  const sortLabel = sorting.find((s) => s.value === params.sort)?.label ?? 'مرتب‌سازی'

  return (
    <ListingProvider value={{ basePath, catalog, facets, navigate, params, pending, total }}>
      <AppBar
        actions={
          <>
            <AppBarAction href="/search" label="جستجو">
              <Icon name="search" size={22} />
            </AppBarAction>
            <ShareAction title={title} />
          </>
        }
        fallbackHref="/"
        title={title}
      />

      {/* موبایل: ردیف چسبان فیلتر/مرتب‌سازی زیر AppBar */}
      <div className="sticky top-14 z-30 border-b bg-background lg:hidden">
        <div className="container flex gap-2 py-2">
          <Button
            block
            className="flex-1"
            iconStart={<Icon name="filter" size={18} />}
            onClick={() => setFiltersOpen(true)}
            size="lg"
            variant="secondary"
          >
            فیلترها
            {active > 0 && (
              <Badge size="sm" tone="brand" variant="solid">
                {toPersianDigits(active)}
              </Badge>
            )}
          </Button>
          <Button
            block
            className="flex-1"
            iconStart={<Icon name="sort" size={18} />}
            onClick={() => setSortOpen(true)}
            size="lg"
            variant="secondary"
          >
            {params.sort === 'newest' ? 'مرتب‌سازی' : sortLabel}
          </Button>
        </div>
      </div>

      <FilterModal onOpenChange={setFiltersOpen} open={filtersOpen} />
      <SortSheet onOpenChange={setSortOpen} open={sortOpen} />

      <div className="container py-3 lg:py-8">
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-12">
          <aside className="hidden lg:sticky lg:top-40 lg:block lg:max-h-[calc(100dvh-11rem)] lg:overflow-y-auto lg:overscroll-contain lg:pb-1">
            <FilterPanel />
          </aside>

          <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="sr-only lg:not-sr-only lg:truncate lg:text-[1.75rem] lg:font-black lg:leading-tight">{title}</h1>
                <p className="text-sm text-muted-foreground" role="status">
                  {pending ? 'در حال به‌روزرسانی…' : `${toPersianDigits(total)} محصول`}
                </p>
              </div>
              <div className="hidden w-52 shrink-0 lg:block">
                <Select
                  aria-label="مرتب‌سازی"
                  onChange={(e) => navigate({ sort: e.target.value as ListingParams['sort'] })}
                  options={sorting.map((s) => ({ label: `مرتب‌سازی: ${s.label}`, value: s.value }))}
                  value={params.sort}
                />
              </div>
            </div>

            <div className="hidden lg:block">
              <ActiveChips />
            </div>
            <div className="lg:hidden">
              <ActiveChips scroll />
            </div>

            <div
              aria-busy={pending}
              className={cn('flex flex-col gap-3 transition-opacity lg:gap-4', pending && 'pointer-events-none opacity-50')}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </ListingProvider>
  )
}

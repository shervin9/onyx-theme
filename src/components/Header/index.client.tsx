'use client'
import { categoryHref } from '@/lib/categoryHref'
import type { CategoryLink } from '@/lib/categories'
import type { Header } from '@/payload-types'
import type { VehicleCatalog } from '@/lib/vehicles'

import { CMSLink } from '@/components/Link'
import { CartModal } from '@/components/Cart/CartModal'
import { VehicleSelectorDialog } from '@/components/VehicleSelector/VehicleSelectorDialog'
import { CategoryIcon } from '@/components/icons/CategoryIcon'
import { Icon } from '@/components/icons/Icon'
import { BrandLogo } from '@/components/icons/logo'
import { hasMobileAppBar, isFlowRoute } from '@/lib/routes'
import { useAuth } from '@/providers/Auth'
import { useMenuCategories } from '@/providers/Catalog'
import { useGarage } from '@/providers/Garage'
import { cn } from '@/utilities/cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { Suspense, useState } from 'react'

import { SearchBar } from './SearchBar'
import { siteConfig } from '@/site.config'
import { useSite } from '@/providers/Site'

type Props = {
  catalog: VehicleCatalog
  categories: CategoryLink[]
  header: Header
}

/** چیپ «خودروی من»: خودروی انتخاب‌شده را نشان می‌دهد و انتخاب‌گر را باز می‌کند */
const GarageChip = (props: { compact?: boolean }) =>
  siteConfig.features.vehicles ? <GarageChipButton {...props} /> : null

const GarageChipButton = ({ compact }: { compact?: boolean }) => {
  const { setSelectorOpen, vehicle } = useGarage()
  return (
    <button
      className={cn(
        'flex h-11 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-sm transition-colors lg:px-3',
        vehicle ? 'bg-brand-soft text-brand-text' : 'ring-1 ring-border hover:bg-accent',
      )}
      onClick={() => setSelectorOpen(true)}
      type="button"
    >
      <Icon name="car" size={22} variant={vehicle ? 'bold' : 'light'} />
      <span className={cn('truncate font-bold', compact ? 'max-w-24 text-xs' : 'max-w-32')}>
        {vehicle ? vehicle.title : 'خودروی من'}
      </span>
      {!compact && <Icon className="opacity-60" name="chevron-down" size={16} />}
    </button>
  )
}

/** دکمهٔ «دسته‌ها» با منوی بازشو (دسکتاپ) */
const MegaMenu = ({ catalog, categories }: Pick<Props, 'catalog' | 'categories'>) => {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        aria-expanded={open}
        className={cn(
          'flex items-center gap-2 border-b-2 py-3 text-sm font-bold transition-colors',
          open ? 'border-brand text-brand-text' : 'border-transparent',
        )}
        onClick={() => setOpen((o) => !o)}
        type="button"
      >
        <Icon name="menu" size={20} />
        دسته‌ها
        <Icon
          className={cn('transition-transform', open && 'rotate-180')}
          name="chevron-down"
          size={16}
        />
      </button>

      {open && (
        <div
          className={cn(
            'absolute start-0 top-full z-50 flex gap-8 rounded-b-xl bg-card p-6 shadow-lg ring-1 ring-border',
            catalog.brands.length ? 'w-[min(64rem,calc(100vw-4rem))]' : 'w-[34rem]',
          )}
        >
          <ul className={cn('grid gap-x-6', catalog.brands.length ? 'w-56 shrink-0' : 'flex-1 grid-cols-2')}>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  className="flex min-h-11 items-center gap-3 font-medium underline-offset-4 hover:underline"
                  href={categoryHref(c)}
                >
                  <CategoryIcon category={c} className="shrink-0 text-muted-foreground" size={20} />
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>

          {catalog.brands.length > 0 && (
            <div className="grid flex-1 grid-cols-3 gap-6 border-s ps-8">
              {catalog.brands.slice(0, 6).map((brand) => (
                <div key={brand.id}>
                  <p className="mb-2 text-sm font-bold">لوازم {brand.title}</p>
                  <ul className="flex flex-col gap-1.5">
                    {catalog.vehicles
                      .filter((v) => v.brandId === brand.id)
                      .slice(0, 6)
                      .map((v) => (
                        <li key={v.id}>
                          <Link
                            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            href={`/shop?car=${encodeURIComponent(v.slug)}`}
                          >
                            {v.model}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function HeaderClient({ catalog, categories: publicCategories, header }: Props) {
  const site = useSite()
  const categories = useMenuCategories(publicCategories)
  const menu = header.navItems || []
  const pathname = usePathname()
  const { user } = useAuth()

  if (isFlowRoute(pathname))
    return siteConfig.features.vehicles ? <VehicleSelectorDialog catalog={catalog} /> : null

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-30 border-b bg-background',
          // صفحات اپ‌گونه در موبایل نوار بالای خودشان را دارند
          hasMobileAppBar(pathname) && 'hidden lg:block',
        )}
      >
        <div className="container flex h-16 items-center gap-3 lg:h-[72px] lg:gap-6">
          <Link aria-label={`${site.name} — صفحهٔ اصلی`} className="shrink-0" href="/">
            <BrandLogo />
          </Link>

          <div className="hidden max-w-2xl flex-1 lg:block">
            <Suspense fallback={<div className="h-11" />}>
              <SearchBar categories={categories} />
            </Suspense>
          </div>

          <div className="ms-auto flex items-center gap-1 lg:gap-2">
            <div className="lg:hidden">
              <GarageChip compact />
            </div>
            <Link
              className="flex h-11 min-w-0 items-center gap-2 rounded-xl border border-input bg-card px-3 text-sm text-muted-foreground lg:hidden"
              href="/search"
            >
              <Icon className="shrink-0" name="search" size={20} />
              <span className="truncate">{siteConfig.features.vehicles ? 'جستجو' : 'جستجوی کالا'}</span>
            </Link>

            <div className="hidden items-center gap-2 lg:flex">
              <GarageChip />
              <Link
                className="flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold hover:bg-accent"
                href={user ? '/account' : site.sms ? '/login' : '/find-order'}
              >
                <Icon name={user || site.sms ? 'user' : 'receipt'} size={22} />
                {user ? user.name || 'حساب من' : !site.sms ? 'پیگیری سفارش' : 'ورود | ثبت‌نام'}
              </Link>
              <span className="mx-1 h-6 w-px bg-border" />
              <CartModal />
            </div>
          </div>
        </div>

        <nav aria-label="منوی اصلی" className="container hidden lg:block">
          <ul className="flex items-center gap-6">
            {categories.length > 0 && (
              <>
                <li>
                  {/* key: با تغییر صفحه منو از نو ساخته و بسته می‌شود */}
                  <MegaMenu catalog={catalog} categories={categories} key={pathname} />
                </li>
                <li aria-hidden className="h-5 w-px bg-border" />
              </>
            )}
            {menu.map((item) => (
              <li key={item.id}>
                <CMSLink
                  {...item.link}
                  appearance="inline"
                  className={cn(
                    'block border-b-2 py-3 text-sm transition-colors',
                    item.link.url === pathname
                      ? 'border-brand font-bold text-brand-text'
                      : 'border-transparent hover:border-border',
                  )}
                />
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {siteConfig.features.vehicles && <VehicleSelectorDialog catalog={catalog} />}
    </>
  )
}

'use client'

import type { VehicleCatalog } from '@/lib/vehicles'
import type { GarageVehicle } from '@/providers/Garage'
import type { CampaignKit, CampaignProduct } from './data'

import { Icon } from '@/components/icons/Icon'
import { ProductGrid } from '@/components/ProductGrid'
import { toPersianDigits } from '@onyx/core/persian'
import { useGarage } from '@/providers/Garage'
import { useUrlParam } from '@/utilities/useUrlParam'
import { Button } from '@kashi-ui/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'

import { AddKitButton } from './AddKitButton'
import { siteConfig } from '@/site.config'

import { CampaignVehiclePicker } from './CampaignVehiclePicker'
import { fitsVehicle } from './theme'

type Props = {
  catalog: VehicleCatalog
  kits: CampaignKit[]
  rest: CampaignProduct[]
}

/** نوار خودرو: «برای خودروی شما: پژو ۲۰۶ · تغییر» یا دعوت به انتخاب خودرو */
const VehicleBar = ({
  count,
  onClear,
  onPick,
  vehicle,
}: {
  count: number
  onClear: () => void
  onPick: () => void
  vehicle: GarageVehicle | null
}) => (
  <div
    className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-brand-soft p-3 sm:p-4"
    data-testid="campaign-vehicle-bar"
  >
    <span className="shrink-0 text-muted-foreground">
      <Icon name="car" size={24} />
    </span>
    {vehicle ? (
      <>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm leading-6">
            برای خودروی شما: <strong className="font-black text-brand-text">{vehicle.title}</strong>
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground" data-testid="campaign-fit-count">
            {toPersianDigits(count)} کالا مناسب خودروی شما
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            className="min-h-11 rounded-xl px-3 text-sm font-bold text-brand-text transition-colors hover:bg-card"
            onClick={onPick}
            type="button"
          >
            تغییر
          </button>
          <button
            aria-label="نمایش همهٔ کالاها بدون فیلتر خودرو"
            className="grid size-11 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-card"
            onClick={onClear}
            type="button"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      </>
    ) : (
      <>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black">خودروی شما چیست؟</p>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
            خودرویتان را انتخاب کنید تا فقط کالاهای مناسب آن را ببینید ({toPersianDigits(count)} کالا در کمپین)
          </p>
        </div>
        <Button className="!min-h-11 shrink-0" onClick={onPick} size="md" variant="primary">
          انتخاب خودرو
        </Button>
      </>
    )}
  </div>
)

const Section = ({
  action,
  count,
  description,
  products,
  title,
}: {
  action?: React.ReactNode
  count: number
  description?: string
  products: CampaignProduct[]
  title: string
}) => (
  <section className="flex flex-col gap-4" data-testid="campaign-section">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-xl font-black sm:text-2xl">
          <span aria-hidden className="h-6 w-1.5 rounded-full bg-brand" />
          {title}
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">
            {toPersianDigits(count)} کالا
          </span>
        </h2>
        {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
    <ProductGrid className="sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" products={products} />
  </section>
)

/**
 * بدنهٔ صفحهٔ کمپین: نوار خودرو، گروه‌های کیت و بقیهٔ کالاها، همه فیلترشده برای خودروی انتخابی
 * (یونیورسال یا سازگار). فیلتر سمت مرورگر است تا تغییر خودرو فوری باشد؛ ?car= برای لینک اشتراکی است.
 */
export const CampaignView = ({ catalog, kits, rest }: Props) => {
  const { clearVehicle, vehicle: garage } = useGarage()
  const router = useRouter()
  const urlCar = useUrlParam('car')
  const [cleared, setCleared] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  // خودروی ?car= در لینک اشتراکی؛ خودروی «گاراژ من» اولویت دارد
  const urlVehicle = useMemo<GarageVehicle | null>(
    () => (urlCar && !cleared ? (catalog.vehicles.find((v) => v.slug === urlCar) ?? null) : null),
    [catalog.vehicles, cleared, urlCar],
  )
  const vehicle = garage ?? urlVehicle

  // آدرس را با خودروی گاراژ هم‌گام نگه می‌داریم تا لینک اشتراکی و رفرش همان نتیجه را بدهند.
  // replaceState دستی را روتر Next در hydrate بازنویسی می‌کند؛ پس از router.replace استفاده می‌کنیم.
  useEffect(() => {
    if (!garage) return
    const url = new URL(window.location.href)
    if (url.searchParams.get('car') === garage.slug) return
    url.searchParams.set('car', garage.slug)
    router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false })
  }, [garage, router])

  const clear = () => {
    clearVehicle()
    setCleared(true)
    const url = new URL(window.location.href)
    if (!url.searchParams.has('car')) return
    url.searchParams.delete('car')
    router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false })
  }

  const view = useMemo(() => {
    const fit = (list: CampaignProduct[]) => list.filter((p) => fitsVehicle(p, vehicle?.id))
    const fittedKits = kits.map((k) => ({ ...k, products: fit(k.products) })).filter((k) => k.products.length)
    const fittedRest = fit(rest)
    const unique = new Set([...fittedKits.flatMap((k) => k.products), ...fittedRest].map((p) => p.id))
    const all = new Set([...kits.flatMap((k) => k.products), ...rest].map((p) => p.id))
    return { all: all.size, count: unique.size, kits: fittedKits, rest: fittedRest }
  }, [kits, rest, vehicle?.id])

  const hasKits = kits.some((k) => k.products.length)

  return (
    <div className="flex flex-col gap-8 sm:gap-10" data-vehicle={vehicle?.slug ?? ''} id="campaign-kit">
      {view.all > 0 && siteConfig.features.vehicles && (
        <VehicleBar
          count={vehicle ? view.count : view.all}
          onClear={clear}
          onPick={() => setPickerOpen(true)}
          vehicle={vehicle}
        />
      )}

      {view.all === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-card px-6 py-14 text-center ring-1 ring-border">
          <span className="shrink-0 text-muted-foreground">
            <Icon name="package" size={32} />
          </span>
          <p className="font-bold">کالاهای این کمپین به‌زودی اضافه می‌شوند</p>
          <p className="text-sm text-muted-foreground">تا آن موقع می‌توانید فروشگاه را ببینید.</p>
          <Button as={Link} href="/shop" size="lg" variant="secondary">
            رفتن به فروشگاه
          </Button>
        </div>
      ) : view.count === 0 ? (
        <div
          className="flex flex-col items-center gap-3 rounded-3xl bg-card px-6 py-14 text-center ring-1 ring-border"
          data-testid="campaign-empty-fit"
        >
          <span className="grid size-16 place-items-center rounded-full bg-muted text-muted-foreground">
            <Icon name="car" size={32} />
          </span>
          <p className="font-bold">فعلاً کالای مخصوص {vehicle?.title} در این کمپین نداریم</p>
          <p className="text-sm text-muted-foreground">خودروی دیگری انتخاب کنید یا همهٔ کالاهای کمپین را ببینید.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button className="!min-h-11" onClick={() => setPickerOpen(true)} size="lg" variant="primary">
              تغییر خودرو
            </Button>
            <Button className="!min-h-11" onClick={clear} size="lg" variant="secondary">
              نمایش همهٔ کالاها
            </Button>
          </div>
        </div>
      ) : (
        <>
          {view.kits.map((kit) => (
            <Section
              action={<AddKitButton products={kit.products} />}
              count={kit.products.length}
              description={kit.description}
              key={kit.id}
              products={kit.products}
              title={kit.title}
            />
          ))}
          {view.rest.length > 0 && (
            <Section
              action={hasKits ? undefined : <AddKitButton products={view.rest} />}
              count={view.rest.length}
              products={view.rest}
              title={hasKits ? 'سایر کالاهای کمپین' : 'کالاهای کمپین'}
            />
          )}
        </>
      )}

      {siteConfig.features.vehicles && (
        <CampaignVehiclePicker catalog={catalog} onOpenChange={setPickerOpen} open={pickerOpen} />
      )}
    </div>
  )
}

'use client'

import type { VehicleCatalog } from '@/lib/vehicles'

import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { useGarage } from '@/providers/Garage'
import { Badge, Button } from '@kashi-ui/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

import { apiFetch } from '@onyx/core/shared'
import { EmptyState } from '../ui'
import { PlateBadge } from './bits'
import { CarFormDialog } from './CarFormDialog'
import type { MyCar } from './types'

type DialogState = { editing?: MyCar; key: number; preset?: number } | null

const CarCard = ({ car, onEdit }: { car: MyCar; onEdit: () => void }) => {
  const router = useRouter()
  const { setVehicle, vehicle } = useGarage()
  const [busy, setBusy] = useState(false)
  const inStore = vehicle?.slug === car.vehicleSlug

  const makePrimary = async () => {
    setBusy(true)
    try {
      await apiFetch(`/api/user-vehicles/${car.id}`, { body: { isPrimary: true }, method: 'PATCH' })
      setVehicle({ id: car.vehicleId, slug: car.vehicleSlug, title: car.vehicleTitle })
      toast.success(`${car.vehicleTitle} خودروی اصلی شد.`)
      router.refresh()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const details = [
    car.year ? `مدل ${toPersianDigits(car.year)}` : null,
    car.odometer != null ? `${car.odometer.toLocaleString('fa-IR')} کیلومتر` : null,
  ].filter(Boolean)

  return (
    <li
      className={
        car.isPrimary
          ? 'rounded-2xl bg-brand-soft/60 p-4 ring-1 ring-brand/20'
          : 'rounded-2xl bg-muted/50 p-4 ring-1 ring-border/60'
      }
      data-car={car.id}
    >
      <div className="flex items-start gap-3">
        <span className="shrink-0 text-muted-foreground">
          <Icon name="car" size={30} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-black leading-snug">{car.vehicleTitle}</p>
            {car.isPrimary && (
              <Badge size="sm" tone="brand">
                خودروی اصلی
              </Badge>
            )}
          </div>
          {car.nickname && <p className="mt-0.5 text-sm text-muted-foreground">{car.nickname}</p>}
          {(car.plate || details.length > 0) && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {car.plate && <PlateBadge plate={car.plate} />}
              {details.join(' · ')}
            </div>
          )}
        </div>
        <button
          aria-label={`ویرایش ${car.vehicleTitle}`}
          className="-me-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-xl text-foreground/70 hover:bg-accent"
          onClick={onEdit}
          type="button"
        >
          <Icon name="edit" size={20} />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {car.isPrimary ? (
          !inStore && (
            <Button
              onClick={() =>
                setVehicle({ id: car.vehicleId, slug: car.vehicleSlug, title: car.vehicleTitle })
              }
              size="md"
              variant="secondary"
            >
              فیلتر فروشگاه با این خودرو
            </Button>
          )
        ) : (
          <Button loading={busy} onClick={makePrimary} size="md" variant="secondary">
            انتخاب به‌عنوان اصلی
          </Button>
        )}
        <Button
          as={Link}
          href={`/shop?car=${encodeURIComponent(car.vehicleSlug)}`}
          size="md"
          variant="tertiary"
        >
          محصولات سازگار
        </Button>
        <Button as={Link} href="/account/reminders" size="md" variant="tertiary">
          یادآورها
        </Button>
      </div>
    </li>
  )
}

/** «خودروهای من» در گاراژ حساب: چند خودرو، یکی «خودروی اصلی» که با انتخاب فروشگاه همگام است */
export const MyCarsPanel = ({ cars, catalog }: { cars: MyCar[]; catalog: VehicleCatalog }) => {
  const router = useRouter()
  const { vehicle } = useGarage()
  const [dialog, setDialog] = useState<DialogState>(null)
  const [saving, setSaving] = useState(false)
  const open = (state: Omit<NonNullable<DialogState>, 'key'>) =>
    setDialog((prev) => ({ ...state, key: (prev?.key ?? 0) + 1 }))

  // خودرویی که پیش از ورود (به‌عنوان مهمان) در فروشگاه انتخاب شده و هنوز در حساب نیست
  const unsaved = vehicle && !cars.some((c) => c.vehicleSlug === vehicle.slug) ? vehicle : null

  const saveSelected = async () => {
    if (!unsaved) return
    setSaving(true)
    try {
      await apiFetch('/api/user-vehicles', {
        body: { isPrimary: cars.length === 0, vehicle: unsaved.id },
        method: 'POST',
      })
      toast.success(`${unsaved.title} در گاراژ شما ذخیره شد.`)
      router.refresh()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {unsaved && (
        <div
          className="flex flex-col gap-3 rounded-2xl bg-warning p-4 sm:flex-row sm:items-center"
          data-unsaved-car
        >
          <Icon className="shrink-0 text-deal-text" name="car" size={28} />
          <p className="flex-1 text-sm leading-7">
            <b>{unsaved.title}</b> را در فروشگاه انتخاب کرده‌اید. در حساب‌تان ذخیره‌اش کنید تا روی
            همهٔ دستگاه‌ها بماند و یادآور بگیرید.
          </p>
          <div className="flex gap-2">
            <Button loading={saving} onClick={saveSelected} size="md" variant="primary">
              ذخیره در گاراژ
            </Button>
          </div>
        </div>
      )}

      {cars.length === 0 ? (
        <EmptyState
          action={
            <Button
              iconStart={<Icon name="plus" size={20} />}
              onClick={() => open({ preset: vehicle?.id })}
              size="lg"
              variant="primary"
            >
              افزودن خودرو
            </Button>
          }
          icon="car"
          text="خودروهای‌تان را ثبت کنید تا فروشگاه فقط لوازم سازگار را نشان دهد و برای بیمه و معاینهٔ فنی یادآور بگیرید."
          title="هنوز خودرویی ثبت نکرده‌اید"
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {cars.map((car) => (
              <CarCard car={car} key={car.id} onEdit={() => open({ editing: car })} />
            ))}
          </ul>
          <div className="flex justify-center lg:justify-start">
            <Button
              iconStart={<Icon name="plus" size={20} />}
              onClick={() => open({})}
              size="lg"
              variant="secondary"
            >
              افزودن خودروی دیگر
            </Button>
          </div>
        </>
      )}

      {dialog && (
        <CarFormDialog
          catalog={catalog}
          editing={dialog.editing}
          isFirst={cars.length === 0}
          key={dialog.key}
          onOpenChange={(o) => !o && setDialog(null)}
          open
          preset={dialog.preset}
        />
      )}
    </div>
  )
}

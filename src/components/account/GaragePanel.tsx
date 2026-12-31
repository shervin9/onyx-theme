'use client'

import { Icon } from '@/components/icons/Icon'
import { useGarage } from '@/providers/Garage'
import { Button } from '@kashi-ui/react'
import Link from 'next/link'
import React from 'react'

import { EmptyState } from './ui'

/** کارت «خودروی من» داخل داشبورد */
export const GarageCard = () => {
  const { setSelectorOpen, vehicle } = useGarage()

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-muted-foreground">
          <Icon name="car" size={30} />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">خودروی انتخاب‌شده</p>
          <p className="truncate font-black">{vehicle ? vehicle.title : 'هنوز خودرویی انتخاب نشده'}</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">
        {vehicle
          ? 'فقط لوازمی را ببینید که دقیقاً به خودروی شما می‌خورد.'
          : 'خودروی خود را انتخاب کنید تا محصولات سازگار با آن را ببینید.'}
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button onClick={() => setSelectorOpen(true)} size="md" variant={vehicle ? 'secondary' : 'primary'}>
          {vehicle ? 'تغییر خودرو' : 'انتخاب خودرو'}
        </Button>
        <Button as={Link} href="/account/garage" size="md" variant="tertiary">
          گاراژ من
        </Button>
      </div>
    </div>
  )
}

/** صفحهٔ «گاراژ من»: خودروی ذخیره‌شده در مرورگر، تغییر و حذف */
export const GaragePanel = () => {
  const { clearVehicle, setSelectorOpen, vehicle } = useGarage()

  if (!vehicle) {
    return (
      <EmptyState
        action={
          <Button onClick={() => setSelectorOpen(true)} size="lg" variant="primary">
            انتخاب خودرو
          </Button>
        }
        icon="car"
        text="خودروی خود را انتخاب کنید تا در همهٔ صفحه‌ها فقط محصولات سازگار با آن را ببینید."
        title="گاراژ شما خالی است"
      />
    )
  }

  return (
    <div>
      <div className="flex items-center gap-4 rounded-2xl bg-brand-soft/60 p-4 ring-1 ring-brand/15">
        <span className="shrink-0 text-muted-foreground">
          <Icon name="car" size={36} />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">خودروی فعلی شما</p>
          <p className="mt-0.5 text-lg font-black leading-snug">{vehicle.title}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        <Button as={Link} block href={`/shop?car=${encodeURIComponent(vehicle.slug)}`} size="lg" variant="primary">
          محصولات سازگار
        </Button>
        <Button block onClick={() => setSelectorOpen(true)} size="lg" variant="secondary">
          تغییر خودرو
        </Button>
        <Button block onClick={clearVehicle} size="lg" variant="danger-secondary">
          حذف از گاراژ
        </Button>
      </div>
      <p className="mt-4 text-xs leading-6 text-muted-foreground">
        خودروی شما فقط در همین مرورگر ذخیره می‌شود.
      </p>
    </div>
  )
}

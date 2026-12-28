'use client'

import type { VehicleCatalog } from '@/lib/vehicles'

import { Icon } from '@/components/icons/Icon'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useGarage } from '@/providers/Garage'
import { useMediaQuery } from '@/utilities/useMediaQuery'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React from 'react'

import { VehicleSelectorClient } from './index.client'

const TITLE = 'خودروی شما چیست؟'
const DESCRIPTION = 'فقط لوازمی را نشانتان می‌دهیم که دقیقاً به ماشین شما می‌خورد.'

/** پنجرهٔ انتخاب خودرو؛ در موبایل بالاکش (bottom sheet) و در دسکتاپ دیالوگ. یک بار در هدر رندر می‌شود. */
export const VehicleSelectorDialog: React.FC<{ catalog: VehicleCatalog }> = ({ catalog }) => {
  const { clearVehicle, selectorOpen, setSelectorOpen, setVehicle, vehicle } = useGarage()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const router = useRouter()
  const popular = catalog.vehicles.filter((v) => v.popular).slice(0, 10)

  const body = (
    <div className="flex flex-col gap-6 px-4 pb-4 md:px-0 md:pb-0">
      {vehicle && (
        <div className="flex items-center gap-3 rounded-2xl bg-brand-soft p-3">
          <span className="grid size-11 place-items-center rounded-xl bg-brand text-white">
            <Icon name="car" size={24} variant="bold" />
          </span>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">خودروی فعلی شما</p>
            <p className="font-bold">{vehicle.title}</p>
          </div>
          <button
            className="rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-card"
            onClick={clearVehicle}
            type="button"
          >
            حذف
          </button>
        </div>
      )}

      <VehicleSelectorClient catalog={catalog} onSelected={() => setSelectorOpen(false)} />

      {popular.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-muted-foreground">انتخاب سریع</p>
          <div className="flex flex-wrap gap-2">
            {popular.map((v) => (
              <button
                className="rounded-full border bg-card px-3.5 py-2 text-sm transition-colors hover:border-brand hover:text-brand-text"
                key={v.id}
                onClick={() => {
                  setVehicle({ id: v.id, slug: v.slug, title: v.title })
                  setSelectorOpen(false)
                  router.push(`/shop?car=${encodeURIComponent(v.slug)}`)
                }}
                type="button"
              >
                {v.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {vehicle && (
        <Link
          className="text-center text-sm text-brand-text"
          href={`/shop?car=${encodeURIComponent(vehicle.slug)}`}
          onClick={() => setSelectorOpen(false)}
        >
          مشاهدهٔ همهٔ لوازم {vehicle.title}
        </Link>
      )}
    </div>
  )

  if (isDesktop) {
    return (
      <Dialog onOpenChange={setSelectorOpen} open={selectorOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{TITLE}</DialogTitle>
            <DialogDescription>{DESCRIPTION}</DialogDescription>
          </DialogHeader>
          {body}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Sheet onOpenChange={setSelectorOpen} open={selectorOpen}>
      <SheetContent side="bottom">
        <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-muted" />
        <SheetHeader className="text-start">
          <SheetTitle className="text-lg">{TITLE}</SheetTitle>
          <SheetDescription>{DESCRIPTION}</SheetDescription>
        </SheetHeader>
        {body}
      </SheetContent>
    </Sheet>
  )
}

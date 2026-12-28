'use client'

import type { VehicleCatalog } from '@/lib/vehicles'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { VehicleSelectorClient } from '@/components/VehicleSelector/index.client'
import { useGarage } from '@/providers/Garage'
import { useMediaQuery } from '@/utilities/useMediaQuery'
import React from 'react'

const TITLE = 'خودروی شما چیست؟'
const DESCRIPTION = 'کیت کمپین را فقط با کالاهایی که به ماشین شما می‌خورد نشانتان می‌دهیم.'

/**
 * انتخاب خودرو در صفحهٔ کمپین: همان انتخاب‌گر «گاراژ من»، اما بدون رفتن به فروشگاه
 * تا مشتری در همین صفحه کیت مخصوص خودرویش را ببیند.
 */
export const CampaignVehiclePicker = ({
  catalog,
  onOpenChange,
  open,
}: {
  catalog: VehicleCatalog
  onOpenChange: (open: boolean) => void
  open: boolean
}) => {
  const { setVehicle } = useGarage()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const popular = catalog.vehicles.filter((v) => v.popular).slice(0, 10)

  const body = (
    <div className="flex flex-col gap-6 px-4 pb-4 md:px-0 md:pb-0">
      <VehicleSelectorClient catalog={catalog} navigate={false} onSelected={() => onOpenChange(false)} />
      {popular.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-muted-foreground">انتخاب سریع</p>
          <div className="flex flex-wrap gap-2">
            {popular.map((v) => (
              <button
                className="min-h-11 rounded-full border bg-card px-3.5 text-sm transition-colors hover:border-brand hover:text-brand-text"
                key={v.id}
                onClick={() => {
                  setVehicle({ id: v.id, slug: v.slug, title: v.title })
                  onOpenChange(false)
                }}
                type="button"
              >
                {v.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  if (isDesktop) {
    return (
      <Dialog onOpenChange={onOpenChange} open={open}>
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
    <Sheet onOpenChange={onOpenChange} open={open}>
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

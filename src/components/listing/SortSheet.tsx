'use client'

import { Icon } from '@/components/icons/Icon'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { sorting } from '@/lib/constants'
import { cn } from '@/utilities/cn'
import React from 'react'

import { useListing } from './context'

/** برگهٔ پایینِ مرتب‌سازی در موبایل؛ با انتخاب هر گزینه اعمال و بسته می‌شود. */
export const SortSheet = ({ onOpenChange, open }: { onOpenChange: (open: boolean) => void; open: boolean }) => {
  const { navigate, params } = useListing()

  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent className="gap-0" side="bottom">
        <SheetHeader className="h-14 justify-center border-b px-4 py-0 text-start">
          <SheetTitle>مرتب‌سازی</SheetTitle>
          <SheetDescription className="sr-only">ترتیب نمایش محصولات را انتخاب کنید</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-1 p-3">
          {sorting.map((s) => {
            const on = s.value === params.sort
            return (
              <button
                aria-pressed={on}
                className={cn(
                  'flex min-h-12 items-center justify-between rounded-xl px-3 text-sm',
                  on ? 'bg-brand-soft font-bold text-brand-text' : 'hover:bg-accent',
                )}
                key={s.value}
                onClick={() => {
                  navigate({ sort: s.value })
                  onOpenChange(false)
                }}
                type="button"
              >
                {s.label}
                {on && <Icon name="check" size={20} />}
              </button>
            )
          })}
        </div>
      </SheetContent>
    </Sheet>
  )
}

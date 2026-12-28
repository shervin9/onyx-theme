import { daysBetween, type DayKey, tehranDayKey } from '@onyx/module-vehicles/dates'
import { REMINDER_TYPE_META, type ReminderType } from '@onyx/module-vehicles/shared'
import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import React from 'react'

import type { PlateValue } from './types'

/** «۵ روز مانده» با رنگ هشدار وقتی نزدیک یا گذشته است */
export const DueChip = ({
  active = true,
  className,
  due,
  today = tehranDayKey(),
}: {
  active?: boolean
  className?: string
  due: DayKey
  today?: DayKey
}) => {
  const days = daysBetween(today, due)
  const label = !active
    ? 'غیرفعال'
    : days < 0
      ? `${toPersianDigits(-days)} روز گذشته`
      : days === 0
        ? 'امروز'
        : days === 1
          ? 'فردا'
          : `${toPersianDigits(days)} روز مانده`
  const tone = !active
    ? 'bg-muted text-muted-foreground'
    : days < 0
      ? 'bg-error text-destructive'
      : days <= 3
        ? 'bg-warning text-deal-text'
        : days <= 10
          ? 'bg-brand-soft text-brand-text'
          : 'bg-muted text-foreground/70'
  return (
    <span
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-bold',
        tone,
        className,
      )}
    >
      {active && days <= 3 && <Icon name="timer" size={14} variant="bold" />}
      {label}
    </span>
  )
}

export const ReminderIcon = ({ className, type }: { className?: string; type: ReminderType }) => (
  <span
    className={cn(
      'shrink-0 text-muted-foreground',
      className,
    )}
  >
    <Icon name={REMINDER_TYPE_META[type].icon} size={24} />
  </span>
)

/** نمایش فشردهٔ پلاک ایران (چپ‌به‌راست مثل پلاک واقعی) */
export const PlateBadge = ({ plate }: { plate: PlateValue }) => (
  <span
    className="inline-flex h-7 items-stretch overflow-hidden rounded-md border border-foreground/25 bg-card text-xs font-bold"
    dir="ltr"
  >
    <span className="flex items-center gap-1 px-2">
      <span>{toPersianDigits(plate.first)}</span>
      <span>{plate.letter}</span>
      <span>{toPersianDigits(plate.middle)}</span>
    </span>
    <span className="flex items-center border-s border-foreground/25 px-1.5">{toPersianDigits(plate.region)}</span>
  </span>
)

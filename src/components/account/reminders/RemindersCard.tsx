import { formatJalaliDay } from '@onyx/module-vehicles/dates'
import { REMINDER_TYPE_META } from '@onyx/module-vehicles/shared'
import { Icon } from '@/components/icons/Icon'
import Link from 'next/link'
import React from 'react'

import { Panel } from '../ui'
import { DueChip, ReminderIcon } from './bits'
import { ReminderPromoCard } from './ReminderPromoCard'
import { carLabel, type MyCar, type ReminderItem } from './types'

/** کارت داشبورد: نزدیک‌ترین یادآورها، یا دعوت به فعال‌سازی یادآور رایگان */
export const RemindersCard = ({ cars, reminders }: { cars: MyCar[]; reminders: ReminderItem[] }) => {
  const upcoming = reminders.filter((r) => r.active).slice(0, 3)
  if (upcoming.length === 0) return <ReminderPromoCard />

  return (
    <Panel
      action={
        <Link className="flex min-h-11 items-center gap-1 text-sm font-bold text-brand-text" href="/account/reminders">
          همهٔ یادآورها
          <Icon name="chevron-left" size={16} />
        </Link>
      }
      title="یادآورهای نزدیک"
    >
      <ul className="flex flex-col divide-y">
        {upcoming.map((r) => {
          const car = cars.find((c) => c.id === r.userVehicleId)
          return (
            <li key={r.id}>
              <Link className="flex min-h-16 items-center gap-3 py-2" href="/account/reminders">
                <ReminderIcon type={r.type} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{r.title || REMINDER_TYPE_META[r.type].label}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {formatJalaliDay(r.dueKey, { year: true })}
                    {car ? ` · ${carLabel(car)}` : ''}
                  </span>
                </span>
                <DueChip due={r.dueKey} />
              </Link>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

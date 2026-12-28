'use client'

import { formatJalaliDay, tehranDayKey } from '@onyx/module-vehicles/dates'
import {
  isReminderType,
  REMINDER_TYPE_META,
  type ReminderType,
  REPEAT_LABELS,
} from '@onyx/module-vehicles/shared'
import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { Badge, Button, Switch } from '@kashi-ui/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

import { apiFetch } from '@onyx/core/shared'
import { EmptyState } from '../ui'
import { DueChip, PlateBadge, ReminderIcon } from './bits'
import { PRESETS, ReminderFormDialog } from './ReminderFormDialog'
import { carLabel, type MyCar, type ReminderItem } from './types'

type DialogState = {
  carId?: number
  editing?: ReminderItem
  key: number
  preset?: ReminderType
} | null

const repeatText = (r: ReminderItem) => {
  if (r.repeat === 'days') return `هر ${toPersianDigits(r.repeatEveryDays ?? 30)} روز`
  if (r.repeat === 'monthly' && r.dayOfMonth) return `ماهانه، روز ${toPersianDigits(r.dayOfMonth)}`
  return REPEAT_LABELS[r.repeat]
}

const ReminderRow = ({
  onEdit,
  reminder,
  today,
}: {
  onEdit: () => void
  reminder: ReminderItem
  today: string
}) => {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [active, setActive] = useState(reminder.active)

  const toggle = async (next: boolean) => {
    setActive(next)
    try {
      await apiFetch(`/api/reminders/${reminder.id}`, { body: { active: next }, method: 'PATCH' })
      router.refresh()
    } catch (e) {
      setActive(!next)
      toast.error((e as Error).message)
    }
  }

  const complete = async () => {
    setBusy(true)
    try {
      const { doc } = await apiFetch<{ doc: { active?: boolean; dueDate: string } }>(
        `/api/reminders/${reminder.id}/complete`,
        { method: 'POST' },
      )
      toast.success(
        doc.active === false
          ? 'انجام شد؛ یادآور بسته شد.'
          : `انجام شد؛ یادآور بعدی ${formatJalaliDay(tehranDayKey(doc.dueDate), { year: true })}.`,
      )
      router.refresh()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-2xl bg-muted/50 p-3 ring-1 ring-border/60 sm:p-4',
        !active && 'opacity-70',
      )}
      data-reminder={reminder.id}
    >
      <div className="flex items-start gap-3">
        <ReminderIcon type={reminder.type} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate font-black">
              {reminder.title || REMINDER_TYPE_META[reminder.type].label}
            </p>
            <DueChip active={active} due={reminder.dueKey} today={today} />
          </div>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            {formatJalaliDay(reminder.dueKey, { year: true })} · {repeatText(reminder)}
          </p>
        </div>
        <button
          aria-label={`ویرایش ${reminder.title}`}
          className="-me-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-xl text-foreground/70 hover:bg-accent"
          onClick={onEdit}
          type="button"
        >
          <Icon name="edit" size={20} />
        </button>
      </div>
      <div className="flex items-center gap-2 border-t border-border/60 pt-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold">
          <Switch checked={active} onChange={(e) => toggle(e.target.checked)} />
          {active ? 'فعال' : 'غیرفعال'}
        </label>
        {active && (
          <Button
            className="ms-auto"
            iconStart={<Icon name="check" size={18} />}
            loading={busy}
            onClick={complete}
            size="md"
            variant="secondary"
          >
            انجام شد
          </Button>
        )}
      </div>
    </li>
  )
}

/** صفحهٔ «یادآورها»: گروه‌بندی بر اساس خودرو، افزودن/ویرایش/حذف، فعال/غیرفعال، «انجام شد» */
export const RemindersPanel = ({
  cars,
  initialPreset,
  reminders,
}: {
  cars: MyCar[]
  /** ?new=insurance ← پنجرهٔ یادآور جدید با همین پیش‌تنظیم باز می‌شود */
  initialPreset?: string
  reminders: ReminderItem[]
}) => {
  const [dialog, setDialog] = useState<DialogState>(() =>
    isReminderType(initialPreset) ? { key: 0, preset: initialPreset } : null,
  )
  const today = tehranDayKey()
  const open = (state: Omit<NonNullable<DialogState>, 'key'>) =>
    setDialog((prev) => ({ ...state, key: (prev?.key ?? 0) + 1 }))

  const groups = [
    ...cars.map((car) => ({ car, items: reminders.filter((r) => r.userVehicleId === car.id) })),
    {
      car: null,
      items: reminders.filter(
        (r) => !r.userVehicleId || !cars.some((c) => c.id === r.userVehicleId),
      ),
    },
  ].filter((g) => g.car || g.items.length)

  return (
    <div className="flex flex-col gap-4">
      {cars.length === 0 && (
        <div className="flex flex-col gap-3 rounded-2xl bg-brand-soft/60 p-4 ring-1 ring-brand/15 sm:flex-row sm:items-center">
          <Icon className="shrink-0 text-brand-text" name="car" size={28} />
          <p className="flex-1 text-sm leading-7">
            خودروی‌تان را در «گاراژ من» ثبت کنید تا پیامک‌ها محصولات مناسب همان ماشین را پیشنهاد
            دهند.
          </p>
          <Button as={Link} href="/account/garage" size="md" variant="secondary">
            افزودن خودرو
          </Button>
        </div>
      )}

      {reminders.length === 0 ? (
        <div className="surface p-4 sm:p-6">
          <EmptyState
            icon="bell"
            text="یک بار تاریخ را ثبت کنید؛ به‌موقع پیامک یادآوری می‌گیرید. رایگان است."
            title="هنوز یادآوری ندارید"
          />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PRESETS.map((p) => (
              <button
                className="flex min-h-14 items-center gap-2 rounded-2xl border bg-card px-3 text-start text-sm font-bold transition-colors hover:border-brand"
                key={p.type}
                onClick={() => open({ preset: p.type })}
                type="button"
              >
                <Icon
                  className="shrink-0 text-brand-text"
                  name={REMINDER_TYPE_META[p.type].icon}
                  size={22}
                />
                {p.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        groups.map(({ car, items }) => (
          <section className="surface p-4 sm:p-6" key={car?.id ?? 'none'}>
            <div className="mb-3 flex items-center gap-3">
              <span className="shrink-0 text-muted-foreground">
                <Icon name={car ? 'car' : 'bell'} size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-black">{car ? carLabel(car) : 'یادآورهای عمومی'}</h2>
                {car && (
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {car.isPrimary && (
                      <Badge size="sm" tone="brand">
                        خودروی اصلی
                      </Badge>
                    )}
                    {car.plate && <PlateBadge plate={car.plate} />}
                  </div>
                )}
              </div>
              <Button
                aria-label={car ? `یادآور جدید برای ${carLabel(car)}` : 'یادآور جدید'}
                iconStart={<Icon name="plus" size={18} />}
                onClick={() => open({ carId: car?.id })}
                size="md"
                variant="tertiary"
              >
                <span className="hidden sm:inline">یادآور جدید</span>
              </Button>
            </div>
            {items.length === 0 ? (
              <div className="flex flex-wrap gap-2">
                {PRESETS.slice(0, 3).map((p) => (
                  <button
                    className="flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-bold hover:border-brand"
                    key={p.type}
                    onClick={() => open({ carId: car?.id, preset: p.type })}
                    type="button"
                  >
                    <Icon name="plus" size={16} />
                    {p.label}
                  </button>
                ))}
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {items.map((r) => (
                  <ReminderRow
                    key={`${r.id}-${r.dueKey}-${r.active}`}
                    onEdit={() => open({ editing: r })}
                    reminder={r}
                    today={today}
                  />
                ))}
              </ul>
            )}
          </section>
        ))
      )}

      {reminders.length > 0 && (
        <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+5rem)] z-10 flex justify-center lg:static lg:justify-start">
          <Button
            className="shadow-card"
            iconStart={<Icon name="plus" size={20} />}
            onClick={() => open({})}
            size="lg"
            variant="primary"
          >
            یادآور جدید
          </Button>
        </div>
      )}

      {dialog && (
        <ReminderFormDialog
          cars={cars}
          defaultCarId={dialog.carId}
          editing={dialog.editing}
          key={dialog.key}
          onOpenChange={(o) => !o && setDialog(null)}
          open
          presetType={dialog.preset}
        />
      )}
    </div>
  )
}

'use client'

import {
  dayKeyToLocalDate,
  formatJalaliDay,
  localDateToDayKey,
  nextJalaliDayOfMonth,
  tehranDayKey,
} from '@onyx/module-vehicles/dates'
import {
  REMINDER_TYPE_META,
  type ReminderRepeat,
  type ReminderType,
  REPEAT_LABELS,
  REPEAT_OPTIONS,
} from '@onyx/module-vehicles/shared'
import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { cn } from '@/utilities/cn'
import { Button, DatePicker, Input, NumberInput, Select } from '@kashi-ui/react'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

import { apiFetch } from '@onyx/core/shared'
import { ResponsiveDialog } from '../ResponsiveDialog'
import { KASHI_FIELD_RING } from '../ui'
import { carLabel, type MyCar, type ReminderItem } from './types'

/** پیش‌تنظیم‌های یک‌لمسی */
export const PRESETS: { label: string; type: ReminderType }[] = [
  { label: 'بیمهٔ شخص ثالث', type: 'insurance' },
  { label: 'معاینهٔ فنی', type: 'inspection' },
  { label: 'سهمیهٔ بنزین (ماهانه)', type: 'fuelQuota' },
  { label: 'تعویض روغن', type: 'oilChange' },
  { label: 'شستشو', type: 'carWash' },
  { label: 'دلخواه', type: 'custom' },
]

const NOTIFY_OPTIONS = [0, 1, 2, 3, 5, 7, 10, 14, 30]

type FormState = {
  carId: string
  dayOfMonth: number
  due: Date | null
  notifyDaysBefore: number
  repeat: ReminderRepeat
  repeatEveryDays: number
  title: string
  type: ReminderType
}

const presetState = (type: ReminderType, carId: string): FormState => {
  const meta = REMINDER_TYPE_META[type]
  const today = tehranDayKey()
  return {
    carId,
    dayOfMonth: 1,
    due: type === 'fuelQuota' ? dayKeyToLocalDate(nextJalaliDayOfMonth(1, today)) : null,
    notifyDaysBefore: meta.notifyDaysBefore,
    repeat: meta.repeat,
    repeatEveryDays: meta.repeatEveryDays ?? 30,
    title: type === 'custom' ? '' : meta.label,
    type,
  }
}

const fromItem = (r: ReminderItem): FormState => ({
  carId: r.userVehicleId ? String(r.userVehicleId) : '',
  dayOfMonth: r.dayOfMonth ?? 1,
  due: dayKeyToLocalDate(r.dueKey),
  notifyDaysBefore: r.notifyDaysBefore ?? REMINDER_TYPE_META[r.type].notifyDaysBefore,
  repeat: r.repeat,
  repeatEveryDays: r.repeatEveryDays ?? 30,
  title: r.title,
  type: r.type,
})

/** افزودن / ویرایش یادآور: برگهٔ پایین در موبایل، پنجره در دسکتاپ */
export const ReminderFormDialog = ({
  cars,
  defaultCarId,
  editing,
  onOpenChange,
  open,
  presetType,
}: {
  cars: MyCar[]
  defaultCarId?: number
  editing?: ReminderItem | null
  onOpenChange: (open: boolean) => void
  open: boolean
  presetType?: ReminderType
}) => {
  const router = useRouter()
  const initialCar = defaultCarId ?? cars.find((c) => c.isPrimary)?.id ?? cars[0]?.id
  const [form, setForm] = useState<FormState>(() =>
    editing
      ? fromItem(editing)
      : presetState(presetType ?? 'insurance', initialCar ? String(initialCar) : ''),
  )
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string>()

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const isFuel = form.type === 'fuelQuota'
  const monthlyByDay = isFuel || form.repeat === 'monthly'

  const pickPreset = (type: ReminderType) => {
    setError(undefined)
    setForm((f) => {
      const next = presetState(type, f.carId)
      return type === 'fuelQuota' ? next : { ...next, due: f.due }
    })
  }

  const setDayOfMonth = (day: number) =>
    setForm((f) => ({
      ...f,
      dayOfMonth: day,
      due: isFuel ? dayKeyToLocalDate(nextJalaliDayOfMonth(day)) : f.due,
    }))

  const save = async () => {
    if (!form.due) return setError('تاریخ سررسید را انتخاب کنید.')
    if (form.type === 'custom' && !form.title.trim())
      return setError('برای یادآور دلخواه عنوان بنویسید.')
    setError(undefined)
    setSaving(true)
    const body = {
      active: true,
      channels: ['sms'],
      dayOfMonth: monthlyByDay ? form.dayOfMonth : null,
      dueDate: localDateToDayKey(form.due),
      notifyDaysBefore: form.notifyDaysBefore,
      repeat: isFuel ? 'monthly' : form.repeat,
      repeatEveryDays: form.repeat === 'days' ? form.repeatEveryDays : null,
      title: form.title.trim() || REMINDER_TYPE_META[form.type].label,
      type: form.type,
      userVehicle: form.carId ? Number(form.carId) : null,
    }
    try {
      if (editing) await apiFetch(`/api/reminders/${editing.id}`, { body, method: 'PATCH' })
      else await apiFetch('/api/reminders', { body, method: 'POST' })
      toast.success(editing ? 'یادآور به‌روز شد.' : 'یادآور ساخته شد؛ به‌موقع پیامک می‌گیرید.')
      onOpenChange(false)
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!editing) return
    setSaving(true)
    try {
      await apiFetch(`/api/reminders/${editing.id}`, { method: 'DELETE' })
      toast.success('یادآور حذف شد.')
      onOpenChange(false)
      router.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <ResponsiveDialog
      footer={
        <div className="flex w-full flex-wrap items-center gap-2">
          {editing &&
            (confirmDelete ? (
              <Button disabled={saving} onClick={remove} size="lg" variant="danger">
                بله، حذف شود
              </Button>
            ) : (
              <Button onClick={() => setConfirmDelete(true)} size="lg" variant="danger-secondary">
                حذف
              </Button>
            ))}
          <div className="ms-auto flex gap-2">
            <Button onClick={() => onOpenChange(false)} size="lg" variant="tertiary">
              انصراف
            </Button>
            <Button loading={saving} onClick={save} size="lg" variant="primary">
              {editing ? 'ذخیره' : 'ساخت یادآور'}
            </Button>
          </div>
        </div>
      }
      icon={<Icon name="bell" size={24} />}
      onOpenChange={onOpenChange}
      open={open}
      title={editing ? 'ویرایش یادآور' : 'یادآور جدید'}
    >
      <div className={cn('flex flex-col gap-4 pb-safe', KASHI_FIELD_RING)}>
        <div>
          <p className="mb-2 text-sm font-bold">نوع یادآور</p>
          <div
            className="-mx-1 flex flex-wrap gap-2 px-1"
            role="radiogroup"
            aria-label="نوع یادآور"
          >
            {PRESETS.map((p) => {
              const selected = form.type === p.type
              return (
                <button
                  aria-checked={selected}
                  className={cn(
                    'flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-bold transition-colors',
                    selected
                      ? 'border-brand bg-brand-soft text-brand-text'
                      : 'border-border bg-card text-foreground/80 hover:border-brand/50',
                  )}
                  key={p.type}
                  onClick={() => pickPreset(p.type)}
                  role="radio"
                  type="button"
                >
                  <Icon
                    name={REMINDER_TYPE_META[p.type].icon}
                    size={18}
                    variant={selected ? 'bold' : 'light'}
                  />
                  {p.label}
                </button>
              )
            })}
          </div>
        </div>

        {cars.length > 0 && (
          <Select
            label="خودرو"
            onChange={(e) => set('carId', e.target.value)}
            options={[
              ...cars.map((c) => ({ label: carLabel(c), value: String(c.id) })),
              { label: 'بدون خودروی مشخص', value: '' },
            ]}
            size="lg"
            value={form.carId}
          />
        )}

        <Input
          label="عنوان"
          maxLength={60}
          onChange={(e) => set('title', e.target.value)}
          optional={form.type !== 'custom'}
          placeholder={REMINDER_TYPE_META[form.type].label}
          size="lg"
          value={form.title}
        />

        {isFuel ? (
          <div className="flex flex-col gap-2">
            <Select
              hint="هر ماه شمسی در این روز یادآوری می‌کنیم. تاریخ رسمی شارژ را از اطلاعیه‌ها بررسی کنید."
              label="روز شارژ در هر ماه"
              onChange={(e) => setDayOfMonth(Number(e.target.value))}
              options={Array.from({ length: 31 }, (_, i) => ({
                label: `روز ${toPersianDigits(i + 1)} هر ماه`,
                value: String(i + 1),
              }))}
              size="lg"
              value={String(form.dayOfMonth)}
            />
            {form.due && (
              <p className="text-sm text-muted-foreground">
                اولین یادآوری:{' '}
                <b className="text-foreground">
                  {formatJalaliDay(localDateToDayKey(form.due), { year: true })}
                </b>
              </p>
            )}
          </div>
        ) : (
          <DatePicker
            hint={
              form.type === 'insurance'
                ? 'تاریخ پایان اعتبار بیمه‌نامه'
                : form.type === 'inspection'
                  ? 'تاریخ پایان اعتبار برگهٔ معاینهٔ فنی'
                  : undefined
            }
            label={
              form.type === 'insurance' || form.type === 'inspection'
                ? 'تاریخ انقضا'
                : 'تاریخ سررسید'
            }
            onChange={(d) => set('due', d)}
            size="lg"
            value={form.due}
          />
        )}

        {!isFuel && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="تکرار"
              onChange={(e) => set('repeat', e.target.value as ReminderRepeat)}
              options={REPEAT_OPTIONS.map((value) => ({ label: REPEAT_LABELS[value], value }))}
              size="lg"
              value={form.repeat}
            />
            {form.repeat === 'days' && (
              <NumberInput
                label="هر چند روز"
                max={730}
                min={1}
                onChange={(v) => set('repeatEveryDays', v ?? 30)}
                unit="روز"
                value={form.repeatEveryDays}
              />
            )}
            {form.repeat === 'monthly' && (
              <Select
                label="روز ماه (شمسی)"
                onChange={(e) => set('dayOfMonth', Number(e.target.value))}
                options={Array.from({ length: 31 }, (_, i) => ({
                  label: toPersianDigits(i + 1),
                  value: String(i + 1),
                }))}
                size="lg"
                value={String(form.dayOfMonth)}
              />
            )}
          </div>
        )}

        <Select
          label="پیامک یادآوری"
          onChange={(e) => set('notifyDaysBefore', Number(e.target.value))}
          options={NOTIFY_OPTIONS.map((n) => ({
            label: n === 0 ? 'همان روز' : `${toPersianDigits(n)} روز قبل`,
            value: String(n),
          }))}
          size="lg"
          value={String(form.notifyDaysBefore)}
        />

        {error && (
          <p className="rounded-xl bg-error px-3 py-2 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
      </div>
    </ResponsiveDialog>
  )
}

'use client'

import type { VehicleCatalog } from '@/lib/vehicles'

import { tehranDayKey, toJalaliParts } from '@onyx/module-vehicles/dates'
import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { useGarage } from '@/providers/Garage'
import { cn } from '@/utilities/cn'
import { Button, Input, NumberInput, PlateInput, Select, Switch } from '@kashi-ui/react'
import { useRouter } from 'next/navigation'
import React, { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { apiFetch } from '@onyx/core/shared'
import { ResponsiveDialog } from '../ResponsiveDialog'
import { KASHI_FIELD_RING } from '../ui'
import type { MyCar, PlateValue } from './types'

const EMPTY_PLATE: PlateValue = { first: '', letter: '', middle: '', region: '' }
const plateEmpty = (p: PlateValue) => !p.first && !p.letter && !p.middle && !p.region

/** افزودن / ویرایش خودرو در «خودروهای من» */
export const CarFormDialog = ({
  catalog,
  editing,
  isFirst,
  onOpenChange,
  open,
  preset,
}: {
  catalog: VehicleCatalog
  editing?: MyCar | null
  isFirst: boolean
  onOpenChange: (open: boolean) => void
  open: boolean
  /** خودروی انتخاب‌شده در فروشگاه برای پیش‌پر کردن */
  preset?: number
}) => {
  const router = useRouter()
  const { setVehicle } = useGarage()
  const presetVehicle = catalog.vehicles.find((v) => v.id === (editing?.vehicleId ?? preset))
  const [brandId, setBrandId] = useState(presetVehicle ? String(presetVehicle.brandId) : '')
  const [vehicleId, setVehicleId] = useState(presetVehicle ? String(presetVehicle.id) : '')
  const [nickname, setNickname] = useState(editing?.nickname ?? '')
  const [plate, setPlate] = useState<PlateValue>(editing?.plate ?? EMPTY_PLATE)
  const [plateValid, setPlateValid] = useState(Boolean(editing?.plate))
  const [year, setYear] = useState(editing?.year ? String(editing.year) : '')
  const [odometer, setOdometer] = useState<number | null>(editing?.odometer ?? null)
  const [primary, setPrimary] = useState(editing ? editing.isPrimary : true)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string>()

  const models = useMemo(
    () => catalog.vehicles.filter((v) => String(v.brandId) === brandId),
    [brandId, catalog.vehicles],
  )
  const thisYear = toJalaliParts(tehranDayKey()).jy
  const years = Array.from({ length: thisYear + 1 - 1370 + 1 }, (_, i) => thisYear + 1 - i)

  const save = async () => {
    const v = catalog.vehicles.find((x) => String(x.id) === vehicleId)
    if (!v) return setError('برند و مدل خودرو را انتخاب کنید.')
    if (!plateEmpty(plate) && !plateValid)
      return setError('پلاک کامل یا معتبر نیست؛ آن را کامل کنید یا خالی بگذارید.')
    setError(undefined)
    setSaving(true)
    const body = {
      isPrimary: isFirst || primary,
      nickname: nickname.trim() || null,
      odometer,
      plate: plateEmpty(plate) ? EMPTY_PLATE : plate,
      vehicle: v.id,
      year: year ? Number(year) : null,
    }
    try {
      if (editing) await apiFetch(`/api/user-vehicles/${editing.id}`, { body, method: 'PATCH' })
      else await apiFetch('/api/user-vehicles', { body, method: 'POST' })
      if (body.isPrimary) setVehicle({ id: v.id, slug: v.slug, title: v.title })
      toast.success(editing ? 'خودرو به‌روز شد.' : 'خودرو به گاراژ شما اضافه شد.')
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
      await apiFetch(`/api/user-vehicles/${editing.id}`, { method: 'DELETE' })
      toast.success('خودرو حذف شد.')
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
                حذف خودرو و یادآورهایش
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
              {editing ? 'ذخیره' : 'افزودن خودرو'}
            </Button>
          </div>
        </div>
      }
      icon={<Icon name="car" size={24} />}
      onOpenChange={onOpenChange}
      open={open}
      title={editing ? 'ویرایش خودرو' : 'افزودن خودرو'}
    >
      <div className={cn('flex flex-col gap-4 pb-safe', KASHI_FIELD_RING)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="برند"
            onChange={(e) => {
              setBrandId(e.target.value)
              setVehicleId('')
            }}
            options={catalog.brands.map((b) => ({ label: b.title, value: String(b.id) }))}
            placeholder="انتخاب برند"
            size="lg"
            value={brandId}
          />
          <Select
            disabled={!brandId}
            label="مدل"
            onChange={(e) => setVehicleId(e.target.value)}
            options={models.map((m) => ({ label: m.model, value: String(m.id) }))}
            placeholder={brandId ? 'انتخاب مدل' : 'اول برند را انتخاب کنید'}
            size="lg"
            value={vehicleId}
          />
        </div>
        <Input
          label="نام دلخواه"
          maxLength={40}
          onChange={(e) => setNickname(e.target.value)}
          optional
          placeholder="مثلاً ماشین خودم"
          size="lg"
          value={nickname}
        />
        <PlateInput
          hint="اختیاری؛ فقط برای شناختن خودروهایتان"
          label="پلاک"
          onChange={(p, valid) => {
            setPlate(p)
            setPlateValid(valid)
          }}
          value={plate}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="سال ساخت"
            onChange={(e) => setYear(e.target.value)}
            options={years.map((y) => ({ label: toPersianDigits(y), value: String(y) }))}
            placeholder="انتخاب سال"
            size="lg"
            value={year}
          />
          <NumberInput
            label="کارکرد فعلی"
            min={0}
            onChange={setOdometer}
            step={1000}
            thousands
            unit="کیلومتر"
            value={odometer}
          />
        </div>
        {!isFirst && !editing?.isPrimary && (
          <Switch
            checked={primary}
            description="فروشگاه محصولات را بر اساس خودروی اصلی فیلتر می‌کند."
            label="خودروی اصلی"
            labelPosition="start"
            onChange={(e) => setPrimary(e.target.checked)}
          />
        )}
        {error && (
          <p className="rounded-xl bg-error px-3 py-2 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
      </div>
    </ResponsiveDialog>
  )
}

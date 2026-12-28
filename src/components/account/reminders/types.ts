import type { DayKey } from '@onyx/module-vehicles/dates'
import type { ReminderRepeat, ReminderType } from '@onyx/module-vehicles/shared'

export type PlateValue = { first: string; letter: string; middle: string; region: string }

/** خودروی ذخیره‌شدهٔ کاربر، ساده‌شده برای کلاینت */
export type MyCar = {
  brandId: number
  id: number
  isPrimary: boolean
  nickname: string
  odometer: number | null
  plate: PlateValue | null
  vehicleId: number
  vehicleSlug: string
  vehicleTitle: string
  year: number | null
}

export type ReminderItem = {
  active: boolean
  dayOfMonth: number | null
  dueKey: DayKey
  id: number
  notifyDaysBefore: number | null
  repeat: ReminderRepeat
  repeatEveryDays: number | null
  title: string
  type: ReminderType
  userVehicleId: number | null
}

export const carLabel = (car: Pick<MyCar, 'nickname' | 'vehicleTitle'>) =>
  car.nickname ? `${car.nickname} · ${car.vehicleTitle}` : car.vehicleTitle

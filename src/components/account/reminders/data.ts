import type { Reminder, User, UserVehicle, Vehicle } from '@/payload-types'
import type { OnyxClient } from '@onyx/sdk'

import { dueKey } from '@onyx/module-vehicles/shared'

import type { MyCar, ReminderItem } from './types'
import { relationId } from '@onyx/core/shared'

const toCar = (doc: UserVehicle): MyCar | null => {
  const v = doc.vehicle as Vehicle | number
  if (!v || typeof v !== 'object') return null
  const plate = doc.plate
  return {
    brandId: relationId(v.brand),
    id: doc.id,
    isPrimary: Boolean(doc.isPrimary),
    nickname: doc.nickname ?? '',
    odometer: doc.odometer ?? null,
    plate:
      plate?.first && plate.letter && plate.middle && plate.region
        ? { first: plate.first, letter: plate.letter, middle: plate.middle, region: plate.region }
        : null,
    vehicleId: v.id,
    vehicleSlug: v.slug ?? '',
    vehicleTitle: v.title ?? v.model,
    year: doc.year ?? null,
  }
}

const toReminder = (doc: Reminder): ReminderItem => ({
  active: doc.active !== false,
  dayOfMonth: doc.dayOfMonth ?? null,
  dueKey: dueKey(doc.dueDate),
  id: doc.id,
  notifyDaysBefore: doc.notifyDaysBefore ?? null,
  repeat: doc.repeat ?? 'none',
  repeatEveryDays: doc.repeatEveryDays ?? null,
  title: doc.title ?? '',
  type: doc.type,
  userVehicleId:
    doc.userVehicle && typeof doc.userVehicle === 'object'
      ? doc.userVehicle.id
      : (doc.userVehicle ?? null),
})

export const loadMyCars = async (onyx: OnyxClient, user: User): Promise<MyCar[]> => {
  try {
    const { docs } = await onyx.data.find<UserVehicle>('user-vehicles', {
      depth: 1,
      limit: 50,
      pagination: false,
      populate: { vehicles: { brand: true, model: true, slug: true, title: true } },
      sort: ['-isPrimary', 'createdAt'],
      where: { owner: { equals: user.id } },
    })
    return docs.map(toCar).filter((c): c is MyCar => Boolean(c))
  } catch (err) {
    console.error('Failed to load user vehicles', err)
    return []
  }
}

export const loadReminders = async (onyx: OnyxClient, user: User): Promise<ReminderItem[]> => {
  try {
    const { docs } = await onyx.data.find<Reminder>('reminders', {
      depth: 0,
      limit: 200,
      pagination: false,
      sort: 'dueDate',
      where: { owner: { equals: user.id } },
    })
    return docs.map(toReminder)
  } catch (err) {
    console.error('Failed to load reminders', err)
    return []
  }
}

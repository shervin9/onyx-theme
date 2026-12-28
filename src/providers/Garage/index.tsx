'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { useAuth } from '@/providers/Auth'
import { storageKey } from '@/site.config'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useLocalStorage } from '@/utilities/useLocalStorage'

/** خودرویی که مشتری انتخاب کرده؛ در مرورگر ذخیره می‌شود تا در همهٔ صفحات بماند («گاراژ من»). */
export type GarageVehicle = { id: number; slug: string; title: string }

type GarageContextType = {
  /** باز/بسته کردن پنجرهٔ انتخاب خودرو از هر جای سایت (هدر، نوار پایین، ...) */
  selectorOpen: boolean
  setSelectorOpen: (open: boolean) => void
  clearVehicle: () => void
  setVehicle: (vehicle: GarageVehicle) => void
  vehicle: GarageVehicle | null
  /**
   * «خودروی اصلی» حساب کاربر واردشده (از «خودروهای من»)؛ برای مهمان null.
   * undefined یعنی هنوز بارگذاری نشده.
   */
  accountPrimary?: GarageVehicle | null
}

const STORAGE_KEY = storageKey('garage')
const SYNCED_KEY = storageKey('garage-synced')

const GarageContext = createContext<GarageContextType>({
  selectorOpen: false,
  setSelectorOpen: () => {},
  clearVehicle: () => {},
  setVehicle: () => {},
  vehicle: null,
})

type PrimaryResponse = {
  docs?: { vehicle?: { id: number; slug?: string | null; title?: string | null } | number }[]
}

/**
 * برای کاربر واردشده، خودروی اصلی حساب را می‌خواند. اگر در این مرورگر خودرویی انتخاب نشده،
 * خودروی اصلی انتخاب می‌شود تا فروشگاه با آن فیلتر شود (یک بار در هر نشست مرورگر؛
 * انتخاب دستی کاربر در فروشگاه بازنویسی نمی‌شود).
 */
const useAccountPrimary = (
  vehicle: GarageVehicle | null,
  setVehicle: (v: GarageVehicle) => void,
): GarageVehicle | null | undefined => {
  const { user } = useAuth()
  const [primary, setPrimary] = useState<{ userId: number; value: GarageVehicle | null }>()
  const userId = user?.id

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    fetch('/api/user-vehicles?where[isPrimary][equals]=true&depth=1&limit=1&select[vehicle]=true', {
      credentials: 'include',
    })
      .then((res) => (res.ok ? (res.json() as Promise<PrimaryResponse>) : { docs: [] }))
      .then(({ docs }) => {
        if (cancelled) return
        const v = docs?.[0]?.vehicle
        const value =
          v && typeof v === 'object' && v.slug
            ? { id: v.id, slug: v.slug, title: v.title ?? v.slug }
            : null
        setPrimary({ userId, value })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [userId])

  const value = primary && primary.userId === userId ? primary.value : undefined

  const router = useRouter()
  const loaded = primary && primary.userId === userId

  useEffect(() => {
    if (!userId || !loaded) return
    const key = `${SYNCED_KEY}:${userId}`
    if (window.sessionStorage.getItem(key)) return
    if (value && !vehicle) {
      window.sessionStorage.setItem(key, '1')
      setVehicle(value)
    } else if (!value && vehicle) {
      // مهمانی که خودرو انتخاب کرده و تازه وارد شده: پیشنهاد ذخیره در حساب
      window.sessionStorage.setItem(key, '1')
      toast(`${vehicle.title} را در گاراژ حساب‌تان ذخیره کنید؟`, {
        action: { label: 'ذخیره', onClick: () => router.push('/account/garage') },
        description: 'تا روی همهٔ دستگاه‌ها بماند و برای بیمه و معاینهٔ فنی یادآور بگیرید.',
        duration: 10000,
      })
    }
  }, [loaded, router, setVehicle, userId, value, vehicle])

  if (!userId) return user === undefined ? undefined : null
  return value
}

export const GarageProvider = ({ children }: { children: React.ReactNode }) => {
  const [raw, setRaw] = useLocalStorage(STORAGE_KEY)
  const [selectorOpen, setSelectorOpen] = useState(false)

  const vehicle = useMemo<GarageVehicle | null>(() => {
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }, [raw])

  const setVehicle = useCallback((next: GarageVehicle) => setRaw(JSON.stringify(next)), [setRaw])
  const clearVehicle = useCallback(() => setRaw(null), [setRaw])
  const accountPrimary = useAccountPrimary(vehicle, setVehicle)

  return (
    <GarageContext.Provider
      value={{ accountPrimary, clearVehicle, selectorOpen, setSelectorOpen, setVehicle, vehicle }}
    >
      {children}
    </GarageContext.Provider>
  )
}

export const useGarage = () => useContext(GarageContext)

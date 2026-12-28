'use client'

import type { CategoryLink } from '@/lib/categories'

import { CATALOG_COOKIE } from '@/lib/catalogCookie'
import { useAuth } from '@/providers/Auth'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

/** تعداد کاتالوگ‌های فعال کاربر جاری؛ undefined یعنی هنوز معلوم نیست */
const useCatalogKey = () => {
  const { user } = useAuth()
  if (user === undefined) return undefined
  return (user?.catalogs ?? []).map((c) => (c && typeof c === 'object' ? c.id : c)).join('.')
}

/**
 * نشانهٔ عضویت را با حساب کاربر یکی نگه می‌دارد. بعد از ورود، خروج، ثبت کد یا قطع دسترسی توسط مدیر،
 * صفحهٔ جاری یک بار با دسترسی تازه رندر می‌شود.
 */
export const CatalogSync = () => {
  const key = useCatalogKey()
  const router = useRouter()

  useEffect(() => {
    if (key === undefined) return
    const current = document.cookie.match(new RegExp(`(?:^|; )${CATALOG_COOKIE}=([^;]*)`))?.[1] ?? ''
    if (current === key) return
    document.cookie = `${CATALOG_COOKIE}=${key}; path=/; samesite=lax; max-age=${key ? 31536000 : 0}`
    router.refresh()
  }, [key, router])

  return null
}

/** دسته‌های منو؛ هدر بین صفحه‌ها مشترک و عمومی است، پس دسته‌های ویژهٔ عضو در مرورگر اضافه می‌شوند */
export const useMenuCategories = (initial: CategoryLink[]) => {
  const key = useCatalogKey()
  const [own, setOwn] = useState<{ docs: CategoryLink[]; key: string }>()

  useEffect(() => {
    if (!key) return
    let alive = true
    const query = new URLSearchParams({ depth: '1', pagination: 'false', sort: 'sortOrder' })
    ;['customIcon', 'icon', 'slug', 'title'].forEach((field) => query.set(`select[${field}]`, 'true'))
    // url از filename ساخته می‌شود
    ;['filename', 'url'].forEach((field) => query.set(`populate[media][${field}]`, 'true'))
    fetch(`/api/categories?${query}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(({ docs }: { docs: CategoryLink[] }) => alive && setOwn({ docs, key }))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [key])

  return key && own?.key === key ? own.docs : initial
}

import { useEffect, useRef } from 'react'

/*
 * افزونهٔ فروشگاه اگر حتی یک بار نتواند سبد را بگیرد (قطعی لحظه‌ای، ری‌استارت سرور، رفتن به صفحهٔ بعد وسط بارگذاری)
 * شناسهٔ سبد را از localStorage پاک می‌کند و سبد مشتری برای همیشه گم می‌شود. نسخهٔ پشتیبان در بارگذاری بعدی
 * برش می‌گرداند؛ فقط وقتی کنار گذاشته می‌شود که خود سرور بگوید این سبد دیگر نیست.
 */
const CART = 'cart'
const SECRET = 'cart_secret'
const BACKUP = 'cart_backup'

type Backup = { id: string; secret?: string }

const read = (): Backup | undefined => {
  try {
    return JSON.parse(localStorage.getItem(BACKUP) ?? 'null') ?? undefined
  } catch {
    return undefined
  }
}

const stored = (key: string) => {
  try {
    return localStorage.getItem(key) ?? undefined
  } catch {
    return undefined
  }
}

export const cartSecret = () => stored(SECRET)
/** افزونه هنوز در حال گرفتن سبد ذخیره‌شده است (با شکست یا موفقیت، تکلیف این کلید روشن می‌شود) */
export const hasStoredCart = () => Boolean(stored(CART))
export const hasCartBackup = () => Boolean(read())

export const clearCartStorage = () => [CART, SECRET, BACKUP].forEach((key) => localStorage.removeItem(key))

/** سبدی که خود سرور می‌گوید نیست، دیگر پشتیبان ندارد */
export const verifyCartBackup = () => {
  const backup = read()
  if (!backup) return
  const query = new URLSearchParams({ depth: '0', ...(backup.secret ? { secret: backup.secret } : {}) })
  fetch(`/api/carts/${backup.id}?${query}`, { credentials: 'include' })
    .then((res) => {
      if ((res.status === 403 || res.status === 404) && read()?.id === backup.id) localStorage.removeItem(BACKUP)
    })
    .catch(() => undefined)
}

const restore = () => {
  const backup = read()
  if (!backup || localStorage.getItem(CART)) return
  localStorage.setItem(CART, backup.id)
  if (backup.secret) localStorage.setItem(SECRET, backup.secret)
  verifyCartBackup()
}

/** باید داخل EcommerceProvider باشد: اثر فرزند پیش از اثر Provider اجرا می‌شود، پس سبدِ برگشته همان بار خوانده می‌شود */
export const useCartBackup = (cartId: number | string | undefined) => {
  const loaded = useRef(false)

  useEffect(restore, [])
  useEffect(() => {
    if (!cartId) {
      // سبدی که باز بود و بسته شد (خروج از حساب)
      if (loaded.current) localStorage.removeItem(BACKUP)
      return
    }
    loaded.current = true
    // افزونه شناسه و secret را در همین چرخه و بعد از این اثر می‌نویسد
    const timer = setTimeout(() => {
      const id = localStorage.getItem(CART)
      if (id) localStorage.setItem(BACKUP, JSON.stringify({ id, secret: localStorage.getItem(SECRET) ?? undefined }))
    })
    return () => clearTimeout(timer)
  }, [cartId])
}

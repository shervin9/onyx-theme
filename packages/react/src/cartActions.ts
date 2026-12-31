import { apiFetch, relationId } from '@onyx/core/shared'
import { useCart as usePluginCart, useEcommerce } from '@payloadcms/plugin-ecommerce/client/react'
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { useAuth } from './auth'
import { cartSecret, hasCartBackup, hasStoredCart, verifyCartBackup } from './cartBackup'

/** فیلدهایی که سبد از محصول و تنوع لازم دارد؛ قیمت و گزینه‌ها را خود افزونه اضافه می‌کند */
export const CART_FIELDS = {
  products: { slug: true, title: true, gallery: true, inventory: true },
  variants: { title: true, inventory: true },
} as const

type PluginCart = ReturnType<typeof usePluginCart>
type Actions = Pick<PluginCart, 'addItem' | 'decrementItem' | 'incrementItem' | 'refreshCart' | 'removeItem'>
type Line = { id?: null | string; product?: unknown; variant?: unknown }
type CartDoc = { id: number | string; items?: Line[] | null; purchasedAt?: null | string }

export const CartContext = createContext<{ actions: Actions; cart: unknown } | null>(null)

const linesOf = (cart: unknown) => (cart as CartDoc | undefined)?.items ?? []

/** محصول یا تنوعی که حذف یا پنهان شده populate نمی‌شود */
const unresolved = ({ product, variant }: Line) =>
  !product || typeof product !== 'object' || Boolean(variant && typeof variant !== 'object')

const fetchCart = (id: number | string) => {
  const secret = cartSecret()
  const query = new URLSearchParams({ depth: '2', ...(secret ? { secret } : {}) })
  for (const field of ['items', 'subtotal', 'purchasedAt']) query.set(`select[${field}]`, 'true')
  for (const field of [...Object.keys(CART_FIELDS.products), 'priceInIRT']) query.set(`populate[products][${field}]`, 'true')
  for (const field of [...Object.keys(CART_FIELDS.variants), 'priceInIRT', 'options'])
    query.set(`populate[variants][${field}]`, 'true')
  return apiFetch<CartDoc>(`/api/carts/${id}?${query}`)
}

/**
 * افزونه خطای تغییر سبد را می‌بلعد و سبد مهمان را بدون secret تازه می‌کند. اینجا موفقیت از عوض‌شدن خود سبد
 * فهمیده می‌شود و تغییر ناموفق خطا می‌دهد. `onLinesDropped`: کالایی بدون خواست مشتری از سبد رفته است.
 */
export const useCartSession = (onLinesDropped?: () => void) => {
  const plugin = usePluginCart()
  const [fresh, setFresh] = useState<{ base: unknown; cart: CartDoc }>()
  // نسخهٔ تازه تا وقتی معتبر است که خود افزونه سبد دیگری نگرفته باشد
  const cart = (fresh && fresh.base === plugin.cart ? fresh.cart : plugin.cart) as CartDoc | undefined
  const latest = useRef({ cart, dropped: onLinesDropped, plugin })
  useLayoutEffect(() => {
    latest.current = { cart, dropped: onLinesDropped, plugin }
  })

  const actions = useMemo(() => {
    const change = async (send: (cart: PluginCart) => Promise<void>, own?: string) => {
      const before = latest.current
      await send(before.plugin)
      // سبد تازه با رندر بعدی می‌رسد
      do await new Promise((resolve) => setTimeout(resolve, 20))
      while (latest.current.plugin.isLoading)
      const after = latest.current.plugin.cart
      if (!after || after === before.plugin.cart) throw new Error('سبد خرید تغییر نکرد.')
      const kept = new Set(linesOf(after).map(({ id }) => id))
      if (linesOf(before.cart).some(({ id }) => id !== own && !kept.has(id))) latest.current.dropped?.()
      return linesOf(after)
    }
    const changeLine = (action: 'decrementItem' | 'incrementItem' | 'removeItem') => async (id: string) => {
      await change((c) => c[action](id), action === 'incrementItem' ? undefined : id)
    }
    const actions: Actions = {
      addItem: async (item, quantity) => {
        const lines = await change((c) => c.addItem(item, quantity))
        const added = lines.some(
          (line) =>
            relationId(line.product) === item.product &&
            (relationId(line.variant) ?? undefined) === (item.variant ?? undefined),
        )
        if (!added) throw new Error('این کالا دیگر در دسترس نیست.')
      },
      decrementItem: changeLine('decrementItem'),
      incrementItem: changeLine('incrementItem'),
      refreshCart: async () => {
        const base = latest.current.plugin.cart
        if (base) setFresh({ base, cart: await fetchCart((base as CartDoc).id) })
      },
      removeItem: changeLine('removeItem'),
    }
    return actions
  }, [])

  // کالای ازدست‌رفته در سبد ذخیره‌شده دیده نمی‌شود ولی در جمع هست؛ برداشته می‌شود و یک بار گفته می‌شود
  const gone = cart?.purchasedAt ? '' : linesOf(cart).filter(unresolved).map(({ id }) => id).filter(Boolean).join(',')
  const cleaned = useRef('')
  useEffect(() => {
    if (!gone || cleaned.current === gone) return
    cleaned.current = gone
    // با ذخیرهٔ سبد، سرور بقیهٔ ردیف‌های ازدست‌رفته را هم برمی‌دارد
    actions
      .removeItem(gone.split(',')[0]!)
      .then(() => latest.current.dropped?.())
      .catch(() => undefined)
  }, [actions, gone])

  return useMemo(() => ({ actions, cart }), [actions, cart])
}

/** سبد خرید؛ تغییر ناموفق (قطعی، خطای سرور) خطا می‌دهد تا مشتری باخبر شود */
export const useCart = (): PluginCart => {
  const plugin = usePluginCart()
  const session = useContext(CartContext)
  if (!session) throw new Error('useCart must be used within CartProvider')
  return { ...plugin, ...session.actions, cart: session.cart as PluginCart['cart'] }
}

const CART_TIMEOUT = 20_000

/** وضعیت بارگذاری سبد؛ «خالی» فقط وقتی گفته می‌شود که واقعاً سبدی نیست، نه روی شبکهٔ کند یا قطع */
export const useCartStatus = (): 'empty' | 'failed' | 'loading' | 'ready' => {
  const { cart } = useCart()
  const { user: account } = useAuth()
  const { user } = useEcommerce()
  const [missing, setMissing] = useState<'empty' | 'failed'>()
  const saved = (user as { cart?: { docs?: unknown[] } } | null)?.cart?.docs?.length
  const pending = account === undefined || Boolean(account && !user) || Boolean(saved)

  useEffect(() => {
    if (cart) return
    const started = Date.now()
    let verified = false
    const timer = setInterval(() => {
      const waiting = pending || hasStoredCart()
      if (waiting && Date.now() - started < CART_TIMEOUT) return
      const failed = waiting || hasCartBackup()
      if (failed && !verified) {
        verified = true
        verifyCartBackup()
      }
      setMissing(failed ? 'failed' : 'empty')
    }, 300)
    return () => clearInterval(timer)
  }, [cart, pending])

  return cart ? 'ready' : (missing ?? 'loading')
}

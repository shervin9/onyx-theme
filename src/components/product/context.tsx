'use client'

import type { Product, Variant, VariantOption, VariantType } from '@/payload-types'

import { getPricing } from '@onyx/core/shared'
import { useCart } from '@onyx/react'
import { useRouter } from 'next/navigation'
import { useUrlParam } from '@/utilities/useUrlParam'
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { toast } from 'sonner'
import { discountPercent } from '@onyx/core/shared'
import { relationId } from '@onyx/core/shared'

export type PdpOptionGroup = {
  id: number
  label: string
  options: { id: number; label: string; available: boolean }[]
}

type PdpContextType = {
  product: Product
  /** گروه‌های تنوع (رنگ، سایز…) با گزینه‌ها؛ خالی یعنی محصول تنوع ندارد */
  groups: PdpOptionGroup[]
  selected: Record<number, number>
  pick: (groupId: number, optionId: number) => void
  variant?: Variant
  /** تنوع دارد ولی هنوز کامل انتخاب نشده */
  needsVariant: boolean
  /** هنوز تنوعی انتخاب نشده و قیمت‌ها فرق دارند: «از …» */
  from: boolean
  price?: number
  compareAt?: number
  discount: number
  /** موجودی واحد انتخاب‌شده؛ برای تنوع انتخاب‌نشده undefined */
  stock?: number
  /** آیا اصلاً چیزی برای فروش هست (حتی اگر تنوعی انتخاب نشده) */
  inStock: boolean
  /** کالای بی‌قیمت فروخته نمی‌شود */
  priced: boolean
  /** سبد: ردیف همین محصول/تنوع */
  cartItemId?: string
  quantity: number
  maxed: boolean
  busy: boolean
  add: () => Promise<void>
  increment: () => Promise<void>
  decrement: () => Promise<void>
  /** وقتی انتخاب تنوع لازم است: انتخابگر را برجسته می‌کند (یا برگهٔ پایین را در موبایل باز می‌کند) */
  requestPick: (opts?: { sheet?: boolean }) => void
  pickerHint: boolean
  sheetOpen: boolean
  setSheetOpen: (open: boolean) => void
}

const PdpContext = createContext<PdpContextType | null>(null)

export const usePdp = () => {
  const ctx = useContext(PdpContext)
  if (!ctx) throw new Error('usePdp must be used inside <PdpProvider>')
  return ctx
}

export const PdpProvider = ({
  children,
  product,
}: {
  children: React.ReactNode
  product: Product
}) => {
  const { addItem, cart, decrementItem, incrementItem, isLoading } = useCart()
  const router = useRouter()
  const [pickerHint, setPickerHint] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const hintTimer = useRef<number | undefined>(undefined)

  const variants = useMemo(
    () =>
      (product.variants?.docs ?? []).filter(
        (v): v is Variant => typeof v === 'object' && v !== null,
      ),
    [product.variants],
  )

  const groups = useMemo<PdpOptionGroup[]>(() => {
    if (!product.enableVariants || !variants.length) return []
    return (product.variantTypes ?? [])
      .filter((t): t is VariantType => typeof t === 'object' && t !== null)
      .map((type) => {
        const options = (type.options?.docs ?? []).filter(
          (o): o is VariantOption => typeof o === 'object' && o !== null,
        )
        return {
          id: type.id,
          label: type.label,
          options: options
            .map((o) => ({
              id: o.id,
              label: o.label,
              // گزینه‌ای که هیچ تنوع موجودی با آن نیست، خط‌خورده نشان داده می‌شود
              available: variants.some(
                (v) => (v.inventory ?? 0) > 0 && v.options.some((vo) => relationId(vo) === o.id),
              ),
            }))
            .filter((o) => variants.some((v) => v.options.some((vo) => relationId(vo) === o.id))),
        }
      })
      .filter((g) => g.options.length > 0)
  }, [product.enableVariants, product.variantTypes, variants])

  // تا وقتی مشتری چیزی انتخاب نکرده، انتخاب از ?variant= در آدرس می‌آید (لینک‌های اشتراکی)
  const urlVariant = useUrlParam('variant')
  const [picked, setPicked] = useState<null | Record<number, number>>(null)
  const selected = useMemo(() => {
    if (picked) return picked
    const next: Record<number, number> = {}
    const initial = urlVariant ? variants.find((v) => String(v.id) === urlVariant) : undefined
    if (!initial) return next
    for (const g of groups) {
      const match = g.options.find((o) => initial.options.some((vo) => relationId(vo) === o.id))
      if (match) next[g.id] = match.id
    }
    return next
  }, [groups, picked, urlVariant, variants])

  const variantFor = useCallback(
    (sel: Record<number, number>) => {
      if (!groups.length || groups.some((g) => sel[g.id] === undefined)) return undefined
      const chosen = groups.map((g) => sel[g.id])
      return variants.find((v) =>
        chosen.every((id) => v.options.some((vo) => relationId(vo) === id)),
      )
    },
    [groups, variants],
  )

  const variant = useMemo(() => variantFor(selected), [selected, variantFor])

  // آدرس را بدون رندر مجدد سرور به‌روز نگه می‌داریم تا لینک اشتراکی همان تنوع را باز کند
  useEffect(() => {
    if (!groups.length || !picked) return
    const url = new URL(window.location.href)
    if (variant) url.searchParams.set('variant', String(variant.id))
    else url.searchParams.delete('variant')
    if (url.href !== window.location.href)
      window.history.replaceState(window.history.state, '', url)
  }, [groups.length, picked, variant])

  const base = getPricing(product)
  const price = variant ? (variant.priceInIRT ?? product.priceInIRT ?? undefined) : base.price
  const compareAt =
    product.compareAtPrice && price && product.compareAtPrice > price
      ? product.compareAtPrice
      : undefined
  const discount = discountPercent(price, compareAt)
  const hasVariants = groups.length > 0
  const stock = hasVariants
    ? (variant?.inventory ?? (variant ? 0 : undefined))
    : (product.inventory ?? 0)
  const inStock = hasVariants
    ? variants.some((v) => (v.inventory ?? 0) > 0)
    : (product.inventory ?? 0) > 0
  const needsVariant = hasVariants && !variant

  const cartItem = cart?.items?.find((item) => {
    if (relationId(item.product) !== product.id) return false
    const itemVariant = item.variant ? relationId(item.variant) : undefined
    return hasVariants ? itemVariant === variant?.id : !itemVariant
  })
  const quantity = cartItem?.quantity ?? 0
  const maxed = typeof stock === 'number' && quantity >= stock

  const run = useCallback(async (fn: () => Promise<void>) => {
    setPending(true)
    try {
      await fn()
    } catch {
      toast.error('خطایی رخ داد؛ دوباره تلاش کنید.')
    } finally {
      setPending(false)
    }
  }, [])

  const addVariant = useCallback(
    (variantId?: number) =>
      run(async () => {
        await addItem({ product: product.id, variant: variantId })
        toast.success('به سبد خرید اضافه شد', {
          action: { label: 'مشاهدهٔ سبد', onClick: () => router.push('/cart') },
        })
      }),
    [addItem, product.id, router, run],
  )
  const add = useCallback(() => addVariant(variant?.id), [addVariant, variant?.id])

  // در برگهٔ پایین (که با «افزودن» باز شده)، کامل شدن انتخاب یعنی افزودن به سبد و بستن برگه
  const pick = useCallback(
    (groupId: number, optionId: number) => {
      const next = { ...selected, [groupId]: optionId }
      setPicked(next)
      setPickerHint(false)
      const chosen = variantFor(next)
      if (sheetOpen && chosen) {
        setSheetOpen(false)
        // تنوع ناموجود هم انتخاب می‌شود تا «موجود شد خبرم کن» برای همان ثبت شود
        if ((chosen.inventory ?? 0) > 0 && (chosen.priceInIRT ?? product.priceInIRT))
          void addVariant(chosen.id)
      }
    },
    [addVariant, product.priceInIRT, selected, sheetOpen, variantFor],
  )

  const cartItemId = cartItem?.id ?? undefined
  const increment = () => run(async () => (cartItemId ? incrementItem(cartItemId) : undefined))
  const decrement = () => run(async () => (cartItemId ? decrementItem(cartItemId) : undefined))

  const requestPick = useCallback((opts?: { sheet?: boolean }) => {
    if (opts?.sheet) {
      setSheetOpen(true)
      return
    }
    setPickerHint(true)
    document.getElementById('pdp-variants')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.clearTimeout(hintTimer.current)
    hintTimer.current = window.setTimeout(() => setPickerHint(false), 2400)
  }, [])

  useEffect(() => () => window.clearTimeout(hintTimer.current), [])

  const value: PdpContextType = {
    add,
    busy: pending || isLoading,
    cartItemId,
    compareAt,
    decrement,
    discount,
    from: base.from && !variant,
    groups,
    increment,
    inStock,
    maxed,
    needsVariant,
    pick,
    pickerHint,
    price,
    priced: Boolean(price),
    product,
    quantity,
    requestPick,
    selected,
    setSheetOpen,
    sheetOpen,
    stock,
    variant,
  }

  return <PdpContext.Provider value={value}>{children}</PdpContext.Provider>
}

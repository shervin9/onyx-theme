'use client'

import type { CampaignProduct } from './data'

import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { Button } from '@kashi-ui/react'
import { useCart } from '@onyx/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { isPurchasable } from './theme'
import { formatNumber } from '@onyx/core/shared'
import { relationId } from '@onyx/core/shared'

/** «افزودن همهٔ کیت به سبد»: کالاهای موجودِ بدون تنوع که هنوز در سبد نیستند را یکی‌یکی اضافه می‌کند. */
export const AddKitButton = ({ products }: { products: CampaignProduct[] }) => {
  const { addItem, cart } = useCart()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  // addItem پلاگین شناسهٔ سبد را از closure می‌خواند؛ بعد از ساخت سبد باید نسخهٔ تازه‌اش را صدا بزنیم
  const addRef = useRef(addItem)
  useEffect(() => {
    addRef.current = addItem
  }, [addItem])

  const inCart = new Set((cart?.items ?? []).map((i) => relationId(i.product)))
  const purchasable = products.filter(isPurchasable)
  const addable = purchasable.filter((p) => !inCart.has(p.id))
  const total = addable.reduce((sum, p) => sum + (p.priceInIRT ?? 0), 0)

  if (!purchasable.length) return null

  if (!addable.length) {
    return (
      <Link
        className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-success px-4 text-sm font-bold text-success-foreground"
        href="/cart"
      >
        <Icon name="success" size={18} variant="bold" />
        همهٔ کیت در سبد شماست · مشاهدهٔ سبد
      </Link>
    )
  }

  const addAll = async () => {
    setBusy(true)
    let added = 0
    try {
      for (const p of addable) {
        const before = addRef.current
        const hadCart = Boolean(cart?.id) || added > 0
        await before({ product: p.id })
        added++
        if (!hadCart) {
          // صبر تا رندر بعدی که addItem را با شناسهٔ سبد تازه می‌سازد (حداکثر ۳ ثانیه)
          for (let i = 0; i < 60 && addRef.current === before; i++) {
            await new Promise((r) => setTimeout(r, 50))
          }
        }
      }
      toast.success(`${toPersianDigits(added)} کالا به سبد خرید اضافه شد`, {
        action: { label: 'مشاهدهٔ سبد', onClick: () => router.push('/cart') },
      })
    } catch {
      toast.error(
        added
          ? `${toPersianDigits(added)} کالا اضافه شد؛ بقیه با خطا روبه‌رو شد.`
          : 'خطایی رخ داد؛ دوباره تلاش کنید.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button
      className="!min-h-11 w-full sm:w-auto"
      data-testid="add-kit"
      iconStart={<Icon name="cart" size={20} />}
      loading={busy}
      onClick={addAll}
      size="lg"
      variant="primary"
    >
      افزودن همهٔ کیت به سبد
      <span className="font-normal opacity-85">
        ({toPersianDigits(addable.length)} کالا{total ? ` · ${formatNumber(total)} تومان` : ''})
      </span>
    </Button>
  )
}

'use client'

import { useState } from 'react'
import type { Order } from '@/payload-types'
import { Icon } from '@/components/icons/Icon'
import { Price } from '@/components/Price'
import { formatNumber } from '@onyx/core/shared'
import { toast } from 'sonner'

type Destination = NonNullable<NonNullable<Order['bankTransfer']>['destination']>

/** شمارهٔ کارت در گروه‌های چهاررقمی برای خوانایی؛ کپی همان رقم‌های پیوسته است */
const groupCard = (value: string) => value.replace(/\s+/g, '').replace(/(.{4})(?=.)/g, '$1 ')

const CopyRow = ({
  children,
  copied,
  label,
  onCopy,
}: {
  children: React.ReactNode
  copied: boolean
  label: string
  onCopy?: () => void
}) => (
  <div className="flex items-center justify-between gap-2 rounded-2xl bg-muted px-4 py-3">
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 break-all font-bold">{children}</div>
    </div>
    {onCopy && (
      <button
        aria-label={`کپی ${label}`}
        className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-bold text-brand-text hover:bg-card"
        onClick={onCopy}
        type="button"
      >
        <Icon name={copied ? 'success' : 'copy'} size={18} />
        {copied ? 'کپی شد' : 'کپی'}
      </button>
    )}
  </div>
)

export const BankTransferDetails = ({
  account,
  amount,
  instructions,
}: {
  account: Destination
  /** مبلغ دقیق قابل واریز (تومان) */
  amount?: number | null
  instructions?: string | null
}) => {
  const [copied, setCopied] = useState('')
  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
    } catch {
      toast.error('شماره را انتخاب و کپی کنید.')
    }
  }
  const rows = [
    ['شماره کارت', account.cardNumber, groupCard],
    ['شماره شبا', account.iban, (v: string) => v],
  ] as const

  return (
    <div className="flex flex-col gap-3 text-sm leading-7">
      {typeof amount === 'number' && amount > 0 && (
        <CopyRow copied={false} label="مبلغ دقیق قابل واریز">
          <Price amount={amount} as="span" className="text-lg font-black text-brand-text" />
          <span className="ms-2 text-xs font-normal text-muted-foreground">
            ({formatNumber(amount * 10)} ریال)
          </span>
        </CopyRow>
      )}
      <p className="flex items-center gap-2 font-bold">
        <Icon className="text-brand-text" name="credit-card" size={20} />
        {[account.bankName, account.accountHolder && `به نام ${account.accountHolder}`]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {rows.map(
        ([label, value, format]) =>
          value && (
            <CopyRow
              copied={copied === label}
              key={label}
              label={label}
              onCopy={() => copy(label, value.replace(/\s+/g, ''))}
            >
              <span className="ltr-nums select-all" dir="ltr">
                {format(value)}
              </span>
            </CopyRow>
          ),
      )}
      {instructions && <p className="text-muted-foreground">{instructions}</p>}
    </div>
  )
}

/** حساب فروشگاه؛ فقط وقتی مشتری این روش را انتخاب کرده و با سبد خودش گرفته می‌شود */
export type BankAccount = Destination & { instructions?: string | null }

export type PaymentSettings = {
  /** کارت‌به‌کارت فعال است */
  available: boolean
  /** درگاه‌های آنلاینی که کلید دارند */
  gateways?: string[]
  /** از بین gateways، قسطی‌ها: فقط با پیشنهادِ همان مبلغ نشان داده می‌شوند (useOffers) */
  instalments?: string[]
}

import { Icon } from '@/components/icons/Icon'
import { DigipayLogo } from '@/components/icons/DigipayLogo'
import { SnappPayLogo } from '@/components/icons/SnappPayLogo'
import React from 'react'

/**
 * نمایش درگاه‌ها (نام، توضیح، لوگو) بر اساس name آداپتور.
 * فهرست درگاه‌های فعال از usePayments().paymentMethods می‌آید (src/payments/client.ts)؛
 * درگاهی که این‌جا نباشد با برچسب خودش و آیکون کارت نمایش داده می‌شود.
 */
type GatewayMeta = { title: string; hint: string; logo: React.ReactNode }

// لوگوی زرین‌پال از @kashi-ui/bank-logos (MIT/CC0)
const ZarinpalLogo = () => (
  <svg aria-hidden className="size-7" viewBox="0 0 48 48">
    <path
      d="M1.289 0h13.424c1.136 0 1.715 1.367.917 2.17L2.24 15.616c-.81.813-2.196.25-2.196-.89L0 1.28C0 .575.568 0 1.289 0m45.443 48H33.288c-1.137 0-1.716-1.367-.918-2.17l13.389-13.446c.809-.813 2.197-.25 2.197.89l.043 13.445c.022.706-.557 1.281-1.267 1.281M1.998 36.368l34.379-34.37c2.663-2.664 6.974-2.664 9.625 0 2.664 2.662 2.664 6.971 0 9.623L11.623 46.003a6.8 6.8 0 0 1-9.625 0 6.81 6.81 0 0 1 0-9.635"
      fill="#ffd23f"
    />
  </svg>
)

const Monogram = ({ children, className }: { children: React.ReactNode; className: string }) => (
  <span
    aria-hidden
    className={`grid size-7 place-items-center rounded-lg text-sm font-black text-white ${className}`}
  >
    {children}
  </span>
)

const GATEWAYS: Record<string, GatewayMeta> = {
  bankTransfer: {
    hint: 'ارسال رسید و تأیید مدیر',
    logo: <Icon className="text-brand-text" name="credit-card" size={28} />,
    title: 'کارت‌به‌کارت / شبا',
  },
  zarinpal: { hint: 'همهٔ کارت‌های عضو شتاب', logo: <ZarinpalLogo />, title: 'زرین‌پال' },
  zibal: {
    hint: 'همهٔ کارت‌های عضو شتاب',
    logo: <Monogram className="bg-[#2f6bff]">Z</Monogram>,
    title: 'زیبال',
  },
  // متن صفحهٔ پرداخت از خود اسنپ‌پی می‌آید (useOffers)
  snapppay: { hint: 'پرداخت قسطی', logo: <SnappPayLogo className="size-7" />, title: 'اسنپ‌پی' },
  digipay: { hint: 'اعتباری، اقساطی یا کیف پول', logo: <DigipayLogo className="size-7" />, title: 'دیجی‌پی' },
  mock: {
    hint: 'بدون اتصال به بانک',
    logo: <Icon className="text-deal-text" name="sparkles" size={28} />,
    title: 'درگاه آزمایشی (فقط توسعه)',
  },
}

export const gatewayMeta = (name: string, label?: string): GatewayMeta =>
  GATEWAYS[name] ?? {
    hint: 'پرداخت آنلاین',
    logo: <Icon className="text-brand-text" name="credit-card" size={28} />,
    title: label ? `درگاه ${label}` : name,
  }

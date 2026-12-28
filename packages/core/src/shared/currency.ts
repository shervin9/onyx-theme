import type { Currency } from '@payloadcms/plugin-ecommerce/types'

/**
 * تومان — قیمت‌ها در دیتابیس به تومان و بدون اعشار ذخیره می‌شوند.
 * کد IRT استاندارد ISO نیست اما زرین‌پال همین کد را می‌پذیرد.
 */
export const IRT: Currency = {
  code: 'IRT',
  decimals: 0,
  label: 'تومان',
  symbol: 'تومان',
}

export const currenciesConfig = {
  defaultCurrency: IRT.code,
  supportedCurrencies: [IRT],
}

const faNumber = new Intl.NumberFormat('fa-IR')

/** ۱۲۳۴۵۰۰ → «۱٬۲۳۴٬۵۰۰» */
export const formatNumber = (value: number) => faNumber.format(Math.round(value))

/** ۱۲۳۴۵۰۰ → «۱٬۲۳۴٬۵۰۰ تومان» */
export const formatToman = (amount: number) => `${formatNumber(amount)} ${IRT.label}`

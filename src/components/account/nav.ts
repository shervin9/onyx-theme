import type { AppIconName } from '@/components/icons/Icon'
import { siteConfig } from '@/site.config'

export type AccountNavItem = {
  href: string
  icon: AppIconName
  label: string
  /** مسیرهایی که این آیتم را فعال نشان می‌دهند */
  match: (pathname: string) => boolean
}

/** فهرست ناوبری حساب (سایدبار دسکتاپ و منوی ردیفی موبایل) */
const ALL_NAV: AccountNavItem[] = [
  { href: '/account', icon: 'grid', label: 'داشبورد', match: (p) => p === '/account' },
  { href: '/orders', icon: 'receipt', label: 'سفارش‌ها', match: (p) => p.startsWith('/orders') },
  { href: '/account/addresses', icon: 'map-pin', label: 'آدرس‌ها', match: (p) => p.startsWith('/account/addresses') },
  { href: '/account/garage', icon: 'car', label: 'گاراژ من', match: (p) => p.startsWith('/account/garage') },
  { href: '/account/reminders', icon: 'bell', label: 'یادآورها', match: (p) => p.startsWith('/account/reminders') },
  { href: '/account/settings', icon: 'user', label: 'اطلاعات حساب', match: (p) => p.startsWith('/account/settings') },
]

const VEHICLE_ROUTES = ['/account/garage', '/account/reminders']

export const ACCOUNT_NAV = ALL_NAV.filter(
  (item) => siteConfig.features.vehicles || !VEHICLE_ROUTES.includes(item.href),
)

/** عنوان نوار بالای موبایل به‌ازای هر مسیر */
export const accountTitle = (pathname: string) => {
  if (pathname.startsWith('/orders/')) return 'جزئیات سفارش'
  return ACCOUNT_NAV.find((item) => item.match(pathname))?.label ?? 'حساب من'
}

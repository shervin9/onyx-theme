'use client'

import type { SiteIdentity } from '@onyx/core/shared'

import React, { createContext, use } from 'react'

/** sms: بدون سرویس پیامک، ورود با کد و وعدهٔ پیامک در سایت دیده نمی‌شود */
export type StoreSite = SiteIdentity & { sms: boolean }

const SiteContext = createContext<null | StoreSite>(null)

/** هویت فروشگاه برای کامپوننت‌های کلاینت؛ مقدارش را layout از getSite می‌دهد */
export const SiteProvider = ({ children, site }: { children: React.ReactNode; site: StoreSite }) => (
  <SiteContext value={site}>{children}</SiteContext>
)

export const useSite = () => {
  const site = use(SiteContext)
  if (!site) throw new Error('useSite باید داخل SiteProvider باشد.')
  return site
}

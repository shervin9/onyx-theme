import 'server-only'

import { siteConfig } from '@/site.config'
import { getCachedGlobal } from '@/utilities/getGlobals'
import type { StoreSite } from '@/providers/Site'
import { type IdentityDoc, resolveIdentity } from '@onyx/core/shared'
import { OnyxError } from '@onyx/sdk'
import { cache } from 'react'

import { cached, onyx } from './onyx'

/** پیامک وصل است؟ موتور قدیمی این را نمی‌گوید؛ آنجا همیشه وصل فرض می‌شود */
const smsReady = () =>
  onyx.site(cached('global_integrations', 'global_shop-settings')).then(
    ({ sms }) => sms !== false,
    () => true,
  )

/**
 * هویت فروشگاه برای سرور: «هویت فروشگاه» پنل روی پیش‌فرض site.config. کامپوننت کلاینت: useSite().
 * موتوری که هنوز این بخش را ندارد خطا می‌دهد و همان پیش‌فرض می‌ماند.
 */
export const getSite = cache(async (): Promise<StoreSite> => {
  const sms = await smsReady()
  try {
    const doc = (await getCachedGlobal('store-identity', 1)()) as IdentityDoc
    return { ...resolveIdentity(siteConfig, doc), sms }
  } catch (error) {
    if (error instanceof OnyxError) return { ...resolveIdentity(siteConfig), sms }
    throw error
  }
})

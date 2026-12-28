import type { Redirect } from '@/payload-types'

import { normalizePath } from '@onyx/core/shared'
import { OnyxError } from '@onyx/sdk'
import { notFound, permanentRedirect } from 'next/navigation'

import { cached, onyx } from './onyx'

/**
 * برای نشانی‌ای که سندی ندارد: اگر در «تغییر مسیرها»ی پنل باشد (اسلاگ عوض‌شده یا نشانی سایت قبلی)
 * انتقال دائمی، وگرنه ۴۰۴. فقط بعد از پیدا نشدن سند صدا زده شود.
 */
export const redirectOrNotFound = async (path: string): Promise<never> => {
  const { docs } = await onyx.data
    .find<Redirect>(
      'redirects',
      { depth: 0, limit: 1, pagination: false, where: { from: { equals: normalizePath(path) } } },
      cached('redirects'),
    )
    .catch((error: unknown) => {
      // موتور قدیمی این کالکشن را ندارد
      if (error instanceof OnyxError) return { docs: [] as Redirect[] }
      throw error
    })
  const to = docs[0]?.to
  if (!to) notFound()
  permanentRedirect(new URL(to, 'http://local').pathname + new URL(to, 'http://local').search)
}

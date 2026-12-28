import 'server-only'

import { cookies } from 'next/headers'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import type { FetchOptions } from '@onyx/sdk'

/**
 * نمای عضو کاتالوگ. صفحه‌های عمومی برای همه کش می‌شوند؛ عضو با همان نشانی به app/(app)/member-view
 * می‌رسد که برای هر درخواست رندر می‌شود، ولی داده‌اش برای همهٔ اعضای همان کاتالوگ‌ها یک بار کش می‌شود.
 */
type View = { catalogs: string; cookie: string }

/** وضعیت همین درخواست؛ بیرون از member-view همیشه خالی است */
const view = cache((): View => ({ catalogs: '', cookie: '' }))

const enter = cache(async (load: (cookie: string) => Promise<Response>) => {
  const cookie = (await cookies()).toString()
  const res = await load(cookie).catch(() => null)
  const user = res?.ok
    ? ((await res.json()) as { user?: { catalogs?: (number | { id: number })[]; roles?: string[] } | null }).user
    : null
  // مدیر همه‌چیز را می‌بیند؛ پاسخ او نباید در کش اعضا بنشیند
  if (!user || user.roles?.includes('admin')) return
  const catalogs = (user.catalogs ?? []).map((c) => (typeof c === 'object' ? c.id : c)).sort((a, b) => a - b)
  Object.assign(view(), { catalogs: catalogs.join('.'), cookie })
})

const loadMe = (cookie: string) =>
  fetch(`${(process.env.ONYX_API_URL || process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/+$/, '')}/api/users/me`, {
    cache: 'no-store',
    headers: { cookie },
  })

/** صفحه یا generateMetadata عمومی را با دسترسی عضو اجرا می‌کند */
export const asMember =
  <A, R>(render: (args: A) => Promise<R> | R) =>
  async (args: A): Promise<R> => {
    await enter(loadMe)
    return render(args)
  }

/** خواندن کش‌شدهٔ عضو؛ null یعنی این درخواست عمومی است */
export const memberFetch = async (input: RequestInfo | URL, init?: FetchOptions): Promise<Response | null> => {
  const { catalogs, cookie } = view()
  if (!catalogs || !init?.next) return null
  const { next, ...rest } = init
  let failed: Response | undefined
  try {
    const body = await unstable_cache(
      async () => {
        const res = await fetch(input, {
          ...rest,
          cache: 'no-store',
          headers: { ...(rest.headers as Record<string, string>), cookie },
        })
        if (!res.ok) {
          failed = res
          throw new Error(`HTTP ${res.status}`)
        }
        return res.text()
      },
      ['catalogs', catalogs, String(input)],
      { revalidate: next.revalidate, tags: next.tags },
    )()
    return new Response(body, { headers: { 'Content-Type': 'application/json' } })
  } catch (error) {
    if (failed) return failed
    throw error
  }
}

import 'server-only'

import { getServerSideURL } from '@onyx/core/shared'
import { createOnyxClient, type FetchOptions } from '@onyx/sdk'
import { cookies } from 'next/headers'
import { connection } from 'next/server'

import { LIST_CACHE_SECONDS } from './constants'
import { memberFetch } from './memberView'

/**
 * کلاینت بک‌اند فروشگاه برای رندر سرور. فرانت فقط از این راه داده می‌خواند (نه Local API پی‌لود)،
 * تا بتواند جدا از بک‌اند اجرا شود. روی سرور ONYX_API_URL آدرس داخلی بک‌اند است.
 */
export const onyx = createOnyxClient({
  baseUrl: process.env.ONYX_API_URL || getServerSideURL(),
  // هنگام build بک‌اندی در دسترس نیست؛ پس چیزی خوانده نمی‌شود و مسیرهای بدون پارامتر پویا می‌مانند.
  // صفحه‌های عمومی با generateStaticParams خالی در اولین بازدید ساخته و با تگ همین داده‌ها کش می‌شوند.
  fetch: async (input, init) => {
    if (process.env.NEXT_PHASE === 'phase-production-build') await connection()
    return (await memberFetch(input, init)) ?? fetch(input, init)
  },
})

/** همان کلاینت با کوکی کاربر جاری: حساب، سفارش‌ها و پیش‌نمایش پیش‌نویس */
export const onyxAsUser = async () =>
  onyx.with({ headers: { cookie: (await cookies()).toString() } })

/**
 * خواندن کش‌شده با تگ نام کالکشن یا global_<slug>. با هر تغییر در پنل، بک‌اند همان تگ را منقضی می‌کند
 * و ویرایش در درخواست بعدی دیده می‌شود.
 */
export const cached = (...tags: string[]): FetchOptions => ({
  next: { revalidate: LIST_CACHE_SECONDS, tags },
})

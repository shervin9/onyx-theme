import { onyx } from '@/lib/onyx'
import { safeRedirect } from '@/lib/safe'

/**
 * لینک کوتاه پیامک یادآور: /r/<shortCode> ← فروشگاهِ فیلترشده با خودروی مشتری و دستهٔ پیشنهادی
 * (با پارامترهای UTM). مقصد و شمارش کلیک در بک‌اند است (GET /api/reminders/go/:code).
 */
export async function GET(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params
  const target = /^[A-Za-z0-9]{4,16}$/.test(code)
    ? await onyx
        .request<{ path?: string }>('GET', `/reminders/go/${code}`)
        .catch(() => ({ path: undefined }))
    : undefined
  // Location نسبی: پشت پروکسی، req.url نشانی داخلی کانتینر است؛ URL فقط حرف فارسی را رمز می‌کند
  const { pathname, search } = new URL(
    safeRedirect(target?.path, '/shop?utm_source=sms&utm_medium=reminder'),
    'http://x',
  )
  return new Response(null, {
    headers: { 'Cache-Control': 'no-store', Location: `${pathname}${search}` },
    status: 302,
  })
}

import { onyx } from '@/lib/onyx'

/**
 * لینک کوتاه پیامک یادآور: /r/<shortCode> ← فروشگاهِ فیلترشده با خودروی مشتری و دستهٔ پیشنهادی
 * (با پارامترهای UTM). مقصد و شمارش کلیک در بک‌اند است (GET /api/reminders/go/:code).
 */
export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params
  const fallback = new URL('/shop?utm_source=sms&utm_medium=reminder', req.url)
  if (!/^[A-Za-z0-9]{4,16}$/.test(code)) return Response.redirect(fallback, 302)

  const target = await onyx
    .request<{ path?: string }>('GET', `/reminders/go/${code}`)
    .catch(() => ({ path: undefined }))
  return Response.redirect(target.path ? new URL(target.path, req.url) : fallback, 302)
}

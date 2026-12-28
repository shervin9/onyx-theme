import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * منقضی کردن کش فرانت (POST، هدر Authorization: Bearer $REVALIDATE_SECRET).
 * - با `{ "tags": ["products"] }`: فقط همان تگ‌ها؛ بک‌اند بعد از هر ویرایش در پنل همین را می‌فرستد.
 * - بدون بدنه: همهٔ کش (بعد از استقرار یا seed).
 */
export async function POST(request: Request): Promise<Response> {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Action forbidden.', { status: 403 })
  }
  const body = (await request.json().catch(() => ({}))) as { tags?: unknown }
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === 'string') : []
  if (tags.length) tags.forEach((tag) => revalidateTag(tag, { expire: 0 }))
  else revalidatePath('/', 'layout')
  return Response.json({ revalidated: tags.length ? tags : 'all' })
}

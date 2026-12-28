import { safeRedirect } from '@/lib/safe'

import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { NextRequest } from 'next/server'

import { onyx } from '@/lib/onyx'

/** پیش‌نمایش پیش‌نویس از پنل: فقط برای کاربر واردشده (کوکی ورود همان دامنه) */
export async function GET(req: NextRequest): Promise<Response> {
  const { searchParams } = new URL(req.url)
  const path = searchParams.get('path')
  const previewSecret = searchParams.get('previewSecret')

  if (previewSecret !== process.env.PREVIEW_SECRET) {
    return new Response('You are not allowed to preview this page', { status: 403 })
  }
  if (!path) return new Response('Insufficient search params', { status: 404 })

  const safePath = safeRedirect(path, '')
  if (!safePath) {
    return new Response('This endpoint can only be used for relative previews', { status: 500 })
  }

  const { user } = await onyx
    .with({ headers: { cookie: req.headers.get('cookie') ?? '' } })
    .request<{ user: unknown }>('GET', '/users/me')
    .catch(() => ({ user: null }))

  const draft = await draftMode()
  if (!user) {
    draft.disable()
    return new Response('You are not allowed to preview this page', { status: 403 })
  }

  draft.enable()
  redirect(safePath)
}

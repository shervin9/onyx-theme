'use client'
import { RefreshRouteOnSave as PayloadLivePreview } from '@payloadcms/live-preview-react'
import { getClientSideURL } from '@onyx/core/shared'
import { useRouter } from 'next/navigation'
import React, { useSyncExternalStore } from 'react'

const noop = () => () => undefined
/** صفحه داخل قاب پیش‌نمایش پنل (iframe) یا پنجره‌ای است که پنل باز کرده */
const inPreview = () => window.parent !== window || Boolean(window.opener)

/**
 * تازه کردن پیش‌نمایش زندهٔ پنل بعد از هر ذخیره. فقط داخل پیش‌نمایش سوار می‌شود، چون هنگام سوار شدن
 * یک بار کل صفحه را دوباره از سرور می‌گیرد؛ برای مشتری‌ها این یعنی دو برابر شدن بار سرور.
 */
export const LivePreviewListener: React.FC = () => {
  const router = useRouter()
  const active = useSyncExternalStore(noop, inPreview, () => false)
  if (!active) return null
  return (
    <PayloadLivePreview
      refresh={router.refresh}
      serverURL={getClientSideURL()}
    />
  )
}

'use client'
import React, { useEffect, useRef, useState } from 'react'

import sealImage from './enamad.png'

/** پیوند رسمی نماد در کد ذخیره‌شده؛ `&` در کدهای قدیمی گاهی `&amp;` است */
const ENAMAD_LINK = /https:\/\/trustseal\.enamad\.ir\/(?:logo\.aspx)?\?id=(\d+)&(?:amp;)?Code=([A-Za-z0-9]+)/i

/**
 * نشان رسمی اینماد. از کد پنل فقط شناسه و Code خوانده می‌شود و HTML آن هرگز رندر نمی‌شود. اگر سرور اینماد
 * تصویر را ندهد (نماد تازه، قطعی، دامنهٔ ناهماهنگ) نشان عمومی اینماد با پیوند همان شناسنامه نمایش داده می‌شود.
 */
export const EnamadSeal: React.FC<{ html: string }> = ({ html }) => {
  const ref = useRef<HTMLImageElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const img = ref.current
    if (!img) return
    const onError = () => setFailed(true)
    // تصویر ممکن است پیش از hydrate شکست خورده باشد
    if (img.complete && img.naturalWidth === 0) onError()
    img.addEventListener('error', onError)
    return () => img.removeEventListener('error', onError)
  }, [html])

  const [, id, code] = ENAMAD_LINK.exec(html) ?? []
  if (!id || !code) return null
  const query = `id=${id}&Code=${code}`

  return (
    <a
      className="mt-4 block w-fit rounded-xl bg-white p-2 ring-1 ring-border"
      href={`https://trustseal.enamad.ir/?${query}`}
      referrerPolicy="origin"
      rel="noopener"
      target="_blank"
    >
      {failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="نماد اعتماد الکترونیکی (اینماد)" className="h-28 w-auto" height={136} src={sealImage.src} width={125} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt="اینماد"
          className="h-28 w-auto"
          ref={ref}
          referrerPolicy="origin"
          src={`https://trustseal.enamad.ir/logo.aspx?${query}`}
        />
      )}
    </a>
  )
}

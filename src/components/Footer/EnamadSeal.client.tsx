'use client'
import React, { useEffect, useRef, useState } from 'react'

import sealImage from './enamad.png'

const ENAMAD = /^https:\/\/trustseal\.enamad\.ir\//i

/**
 * نشان رسمی اینماد از کد HTML پنل. اگر سرور اینماد تصویر را ندهد (نماد تازه، قطعی، دامنهٔ ناهماهنگ)
 * به‌جای کادر خالی، نشان عمومی اینماد با پیوند همان شناسنامه نمایش داده می‌شود؛ اعتبار نماد را شناسنامه می‌گوید.
 */
export const EnamadSeal: React.FC<{ html: string }> = ({ html }) => {
  const ref = useRef<HTMLDivElement>(null)
  const [certificate, setCertificate] = useState<string>()

  useEffect(() => {
    const img = ref.current?.querySelector('img')
    if (!img) return
    const onError = () => {
      const href = img.closest('a')?.href
      if (href && ENAMAD.test(href)) setCertificate(href)
    }
    // تصویر ممکن است پیش از hydrate شکست خورده باشد
    if (img.complete && img.naturalWidth === 0) onError()
    img.addEventListener('error', onError)
    return () => img.removeEventListener('error', onError)
  }, [html])

  if (certificate) {
    return (
      <a
        className="mt-4 block w-fit rounded-xl bg-white p-2 ring-1 ring-border"
        href={certificate}
        referrerPolicy="origin"
        rel="noopener"
        target="_blank"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="نماد اعتماد الکترونیکی (اینماد)" className="h-28 w-auto" height={136} src={sealImage.src} width={125} />
      </a>
    )
  }
  return (
    <div
      className="mt-4 w-fit rounded-xl bg-white p-2 ring-1 ring-border [&_img]:h-28 [&_img]:w-auto"
      dangerouslySetInnerHTML={{ __html: html }}
      ref={ref}
    />
  )
}

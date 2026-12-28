import Script from 'next/script'
import React from 'react'

/**
 * Google Tag Manager با شناسهٔ پنل («سئو و هوش مصنوعی»)؛ بعد از تعاملی شدن صفحه بارگذاری می‌شود.
 * لینک سفارش مهمان (accessToken و ایمیل در نشانی) استثناست: ابزارهای آمار نشانی کامل صفحه را می‌فرستند.
 */
export const TagManager = ({ id }: { id?: string | null }) => {
  if (!id || !/^GTM-[A-Z0-9]+$/.test(id)) return null
  return (
    <Script
      dangerouslySetInnerHTML={{
        __html: `if(!/[?&]accessToken=/.test(location.search)){(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${id}')}`,
      }}
      id="google-tag-manager"
      strategy="afterInteractive"
    />
  )
}

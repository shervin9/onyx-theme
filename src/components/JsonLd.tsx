import { jsonLdText } from '@onyx/sdk/seo'
import React from 'react'

/** دادهٔ ساختاریافتهٔ schema.org (سازنده‌ها در @onyx/sdk/seo) */
export const JsonLd = ({ data }: { data: unknown }) => (
  <script dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} type="application/ld+json" />
)

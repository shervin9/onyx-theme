import type { ContentBlock as ContentBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { RichText } from '@/components/RichText'
import { cn } from '@/utilities/cn'
import React from 'react'

const spans = {
  full: 'lg:col-span-12',
  half: 'lg:col-span-6',
  oneThird: 'lg:col-span-4',
  twoThirds: 'lg:col-span-8',
}

/** متن صفحه‌ها؛ ستون تمام‌عرض هم در اندازهٔ خواندنی می‌ماند و از لبهٔ راست شروع می‌شود */
export const ContentBlock: React.FC<ContentBlockProps> = ({ columns }) => (
  <div className="container">
    <div className="grid gap-x-16 gap-y-8 lg:grid-cols-12">
      {columns?.map(({ enableLink, id, link, richText, size }) => (
        <div className={cn(spans[size ?? 'full'])} key={id}>
          {richText && (
            <RichText className="mx-0 max-w-[68ch]" data={richText} enableGutter={false} />
          )}
          {enableLink && <CMSLink {...link} />}
        </div>
      ))}
    </div>
  </div>
)

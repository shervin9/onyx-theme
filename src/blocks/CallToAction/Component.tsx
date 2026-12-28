import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'
import { RichText } from '@/components/RichText'
import { CMSLink } from '@/components/Link'

export const CallToActionBlock: React.FC<
  CTABlockProps & {
    id?: string | number
    className?: string
  }
> = ({ links, richText }) => {
  return (
    <div className="container">
      <div className="flex flex-col gap-6 rounded-xl bg-muted p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
        {richText && <RichText className="mx-0 max-w-2xl" data={richText} enableGutter={false} />}
        <div className="flex shrink-0 flex-wrap gap-3">
          {(links || []).map(({ link }, i) => (
            <CMSLink key={i} size="lg" {...link} />
          ))}
        </div>
      </div>
    </div>
  )
}

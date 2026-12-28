import { cn } from '@/utilities/cn'
import Link from 'next/link'
import React from 'react'

/** تیتر بخش و لینک «همه» روی یک خط؛ توضیح کوتاه (اختیاری) زیر تیتر */
export const SectionHeading = ({
  className,
  href,
  kicker,
  title,
}: {
  className?: string
  href?: string
  kicker?: string
  title: string
}) => (
  <div className={cn('mb-4 flex items-baseline justify-between gap-4 sm:mb-5', className)}>
    <div className="min-w-0">
      <h2 className="text-balance text-lg font-black leading-tight sm:text-2xl">{title}</h2>
      {kicker && <p className="mt-1.5 text-sm text-muted-foreground">{kicker}</p>}
    </div>
    {href && (
      <Link
        aria-label={`دیدن همه: ${title}`}
        className="-my-3 flex min-h-11 shrink-0 items-center text-sm font-bold underline decoration-border underline-offset-8 transition-colors hover:decoration-current"
        href={href}
      >
        دیدن همه
      </Link>
    )}
  </div>
)

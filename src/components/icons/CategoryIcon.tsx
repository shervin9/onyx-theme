import type { CategoryLink } from '@/lib/categories'

import { cn } from '@/utilities/cn'
import React from 'react'

import { Icon } from './Icon'

/** آیکون دسته: SVG اختصاصی پنل (با mask، پس رنگ متن را می‌گیرد) یا آیکون انتخاب‌شده از فهرست */
export const CategoryIcon = ({
  category: { customIcon, icon },
  className,
  size,
}: {
  category: Pick<CategoryLink, 'customIcon' | 'icon'>
  className?: string
  size: number
}) => {
  const url = customIcon && typeof customIcon === 'object' ? customIcon.url : null
  if (url) {
    // mask فقط از همین دامنه بارگذاری می‌شود
    const mask = `url(${JSON.stringify(url.replace(/^https?:\/\/[^/]+/, ''))}) center / contain no-repeat`
    return (
      <span
        aria-hidden
        className={cn('block bg-current', className)}
        style={{ height: size, mask, WebkitMask: mask, width: size }}
      />
    )
  }
  return icon ? <Icon className={className} name={icon} size={size} /> : null
}

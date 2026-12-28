import React from 'react'

import { type AppIconName, iconBodies } from './kashi.generated'

export type { AppIconName }

type Props = Omit<React.SVGProps<SVGSVGElement>, 'name'> & {
  name: AppIconName | (string & {})
  size?: number | string
  /** light: خطی · bold: توپر · bulk: حجمی · two-tone: دورنگ */
  variant?: 'bold' | 'bulk' | 'light' | 'two-tone'
  title?: string
}

/** آیکون‌های کاشی (سبک Iconsax)؛ فقط زیرمجموعهٔ استفاده‌شده در باندل است. */
export const Icon = ({ name, size = 20, variant = 'light', title, ...rest }: Props) => {
  const body = iconBodies[`${name}:${variant}`] ?? iconBodies[`${name}:light`] ?? ''

  return (
    <svg
      aria-hidden={title ? undefined : true}
      fill="none"
      height={size}
      role={title ? 'img' : undefined}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      viewBox="0 0 20 20"
      width={size}
      xmlns="http://www.w3.org/2000/svg"
      {...rest}
      dangerouslySetInnerHTML={{ __html: (title ? `<title>${title}</title>` : '') + body }}
    />
  )
}

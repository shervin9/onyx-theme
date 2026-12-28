'use client'

import { Button, type ButtonProps } from '@kashi-ui/react'
import Link from 'next/link'
import React from 'react'

/**
 * دکمهٔ لینک برای صفحه‌های سروری: `as={Link}` تابع است و از سرور به کلاینت منتقل نمی‌شود،
 * پس لینک داخل یک مرز کلاینتی بسته می‌شود.
 */
export const LinkButton = ({ href, ...props }: Omit<ButtonProps, 'as' | 'href'> & { href: string }) => (
  <Button as={Link} href={href} {...props} />
)

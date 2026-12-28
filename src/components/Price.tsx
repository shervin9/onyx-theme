import { formatToman } from '@onyx/core/shared'
import { cn } from '@/utilities/cn'
import React from 'react'

/** مبلغ به تومان، مثل «۱۲۵٬۰۰۰ تومان» */
export const Price = ({
  amount,
  as: Element = 'p',
  className,
}: {
  amount: number
  as?: 'p' | 'span'
  className?: string
}) => <Element className={cn('whitespace-nowrap', className)}>{formatToman(amount)}</Element>

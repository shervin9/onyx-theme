import { LogoIcon, Wordmark } from '@/components/icons/logo'
import { cn } from '@/utilities/cn'
import React from 'react'

/**
 * تصویر پیش‌فرض کالاهای بدون عکس: زمینهٔ ساده و نشان‌واژهٔ محو برند (بندانگشتی: نماد).
 * کل فضای والد را پر می‌کند؛ والد باید اندازه/نسبت را تعیین کند.
 */
export const ProductPlaceholder = ({
  className,
  size = 'md',
}: {
  className?: string
  /** sm: بندانگشتی (سبد، سفارش) · md: کارت محصول · lg: گالری صفحهٔ محصول */
  size?: 'lg' | 'md' | 'sm'
}) => (
  <div
    aria-label="بدون تصویر"
    className={cn(
      'absolute inset-0 grid place-items-center bg-card',
      className,
    )}
    role="img"
  >
    {size === 'sm' ? (
      <LogoIcon className="h-6 text-2xl opacity-25" />
    ) : (
      <Wordmark
        className={cn(
          'w-auto text-brand-text opacity-20 grayscale',
          size === 'md' ? 'h-6 text-2xl md:h-7 md:text-[28px]' : 'h-10 text-[40px] md:h-12 md:text-5xl',
        )}
      />
    )}
  </div>
)

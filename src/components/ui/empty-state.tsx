import { Icon } from '@/components/icons/Icon'
import { LottiePlayer } from '@/components/lottie/LottiePlayer'
import { cn } from '@/utilities/cn'
import React from 'react'

/**
 * حالت خالی (سبد، جستجو، سفارش‌ها…): آیکون کاشی یا انیمیشن Lottie، تیتر، توضیح و اکشن.
 * `lottie` نام فایل در public/lottie است (json و پوستر webp هم‌نام).
 */
export const EmptyState = ({
  action,
  className,
  icon,
  lottie,
  text,
  title,
}: {
  action?: React.ReactNode
  className?: string
  icon?: string
  lottie?: string
  text?: React.ReactNode
  title: React.ReactNode
}) => (
  <div className={cn('flex flex-col items-center px-4 py-10 text-center', className)}>
    {lottie ? (
      <LottiePlayer
        className="mb-2 size-36"
        poster={`/lottie/${lottie}.webp`}
        src={`/lottie/${lottie}.json`}
      />
    ) : icon ? (
      <Icon className="mb-4 text-muted-foreground" name={icon} size={36} />
    ) : null}
    <p className="text-lg font-black">{title}</p>
    {text && <p className="mt-1.5 max-w-xs text-sm leading-7 text-muted-foreground">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

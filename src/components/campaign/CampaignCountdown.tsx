'use client'

import { cn } from '@/utilities/cn'
import { pad2, splitDuration, useCountdown } from '@/utilities/useCountdown'
import { useRouter } from 'next/navigation'
import React from 'react'

/** شمارش معکوس تا پایان کمپین (روز : ساعت : دقیقه : ثانیه)؛ با پایان، صفحه از نو گرفته می‌شود تا کمپین پنهان شود. */
export const CampaignCountdown = ({
  className,
  endsAt,
  size = 'md',
}: {
  className?: string
  endsAt: string
  size?: 'md' | 'sm'
}) => {
  const router = useRouter()
  const left = useCountdown(
    () => new Date(endsAt).getTime(),
    () => router.refresh(),
  )

  if (left === 0) return null

  const { days, hours, minutes, seconds } = splitDuration(left ?? 0)
  const parts = [
    { label: 'روز', value: days },
    { label: 'ساعت', value: hours },
    { label: 'دقیقه', value: minutes },
    { label: 'ثانیه', value: seconds },
  ]

  return (
    <div
      aria-label="زمان باقی‌مانده تا پایان کمپین"
      className={cn('flex items-start gap-1.5', className)}
      role="timer"
      suppressHydrationWarning
    >
      {parts.map((p) => (
        <span className="flex flex-col items-center gap-1" key={p.label}>
          <span
            className={cn(
              'grid place-items-center rounded-xl bg-white/15 font-black text-white ring-1 ring-white/20 backdrop-blur',
              size === 'sm'
                ? 'h-9 min-w-9 px-1 text-base'
                : 'h-11 min-w-11 px-1.5 text-lg sm:h-12 sm:min-w-12 sm:text-xl',
            )}
            suppressHydrationWarning
          >
            {left === null ? '--' : pad2(p.value)}
          </span>
          <span className="text-[10px] text-white/75">{p.label}</span>
        </span>
      ))}
    </div>
  )
}

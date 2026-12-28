import { LottiePlayer } from '@/components/lottie/LottiePlayer'
import React from 'react'

import { heroScenes } from './scenes'

/** تصویر بنر بدون عکس: فقط شیء اصلی صحنه، بدون هاله و تزئین */
export const HeroArt = ({ priority = false, scene: name }: { priority?: boolean; scene: string }) => {
  const main = heroScenes[name]
  if (!main) return null
  const poster = `/banners/objects/${main.poster}.webp`

  return (
    <div aria-hidden className="size-48 sm:size-72 lg:size-[26rem]">
      {main.lottie ? (
        <LottiePlayer
          className="size-full"
          loop={main.loop ?? true}
          poster={poster}
          priority={priority}
          src={main.lottie}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- شیء از پیش بهینه‌شده
        <img
          alt=""
          className="size-full object-contain"
          fetchPriority={priority ? 'high' : 'low'}
          height={416}
          loading={priority ? 'eager' : 'lazy'}
          src={poster}
          width={416}
        />
      )}
    </div>
  )
}

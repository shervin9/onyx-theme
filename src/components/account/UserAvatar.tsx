import { Icon } from '@/components/icons/Icon'
import { cn } from '@/utilities/cn'
import { Avatar } from '@kashi-ui/react'
import React from 'react'

/** آواتار با حروف اول نام؛ بدون نام، آیکون کاربر. */
export const UserAvatar = ({
  className,
  name,
  size = 'lg',
}: {
  className?: string
  name?: string | null
  size?: 'md' | 'lg' | 'xl' | '2xl'
}) =>
  name ? (
    <Avatar brand className={className} name={name} size={size} />
  ) : (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-brand-soft text-brand-text',
        { 'size-10': size === 'md', 'size-12': size === 'lg', 'size-14': size === 'xl', 'size-16': size === '2xl' },
        className,
      )}
    >
      <Icon name="user" size={size === '2xl' ? 30 : 24} variant="bold" />
    </span>
  )

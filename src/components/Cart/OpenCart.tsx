import { Icon } from '@/components/icons/Icon'
import React from 'react'
import { CountBadge } from '@/components/ui/badges'

export const OpenCartButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'> & { quantity?: number }
>(function OpenCartButton({ quantity, ...rest }, ref) {
  return (
    <button
      aria-label={quantity ? `سبد خرید، ${quantity} کالا` : 'سبد خرید'}
      className="relative grid size-11 place-items-center rounded-xl hover:bg-accent"
      ref={ref}
      type="button"
      {...rest}
    >
      <Icon name="cart" size={24} />
      <CountBadge className="-top-0.5 -end-0.5" count={quantity ?? 0} size="lg" />
    </button>
  )
})

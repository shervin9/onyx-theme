'use client'

import { CartProvider } from '@onyx/react'
import React from 'react'
import { toast } from 'sonner'

import { clearCheckoutFlow } from '@/components/checkout/flowState'
import { gatewayClients } from '@/payments/client'

export { useResetCartSession } from '@onyx/react'

const notifyDropped = () =>
  toast.info('یک یا چند کالا دیگر موجود نیست و از سبد شما برداشته شد.', { id: 'cart-dropped' })

export const StoreEcommerceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CartProvider gateways={gatewayClients} onCartClosed={clearCheckoutFlow} onLinesDropped={notifyDropped}>
    {children}
  </CartProvider>
)

'use client'

import { CartProvider } from '@onyx/react'
import React from 'react'

import { clearCheckoutFlow } from '@/components/checkout/flowState'
import { gatewayClients } from '@/payments/client'

export { useResetCartSession } from '@onyx/react'

export const StoreEcommerceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CartProvider gateways={gatewayClients} onCartClosed={clearCheckoutFlow}>
    {children}
  </CartProvider>
)

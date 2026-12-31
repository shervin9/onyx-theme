'use client'

/**
 * @onyx/react — پایهٔ React فرانت فروشگاه Onyx.
 *
 * ```tsx
 * <OnyxProvider>{children}</OnyxProvider>
 * const { user, requestOtp, verifyOtp } = useAuth()
 * const { cart, addItem } = useCart()
 * ```
 * درخواست‌ها به /api همان دامنه می‌روند؛ روی سرور Onyx مسیر /api به بک‌اند فروشگاه می‌رسد.
 */
import React from 'react'

import { AuthProvider } from './auth'
import { CartProvider, type CartProviderProps } from './cart'

export * from './auth'
export * from './cart'
export { useAddressesStatus } from './addresses'
export { useCart, useCartStatus } from './cartActions'
export * from './payment'
export { useAddresses, useCurrency, useEcommerce, usePayments } from '@payloadcms/plugin-ecommerce/client/react'

export const OnyxProvider: React.FC<CartProviderProps> = ({ children, ...cart }) => (
  <AuthProvider>
    <CartProvider {...cart}>{children}</CartProvider>
  </AuthProvider>
)

import { AuthProvider } from '@/providers/Auth'
import { CatalogSync } from '@/providers/Catalog'
import { StoreEcommerceProvider } from './Ecommerce'
import React from 'react'

import { HeaderThemeProvider } from './HeaderTheme'
import { ThemeProvider } from './Theme'
import { SonnerProvider } from '@/providers/Sonner'
import { GarageProvider } from '@/providers/Garage'

export const Providers: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HeaderThemeProvider>
          <SonnerProvider />
          <CatalogSync />
          <StoreEcommerceProvider>
            <GarageProvider>{children}</GarageProvider>
          </StoreEcommerceProvider>
        </HeaderThemeProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

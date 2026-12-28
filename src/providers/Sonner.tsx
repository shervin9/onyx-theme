'use client'

import { useTheme } from '@/providers/Theme'
import { useMediaQuery } from '@/utilities/useMediaQuery'
import { Toaster } from 'sonner'

export const SonnerProvider = ({ children }: { children?: React.ReactNode }) => {
  const { theme } = useTheme()
  // موبایل: بالای صفحه تا روی نوار ناوبری و نوار خرید چسبان پایین نیفتد
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  return (
    <>
      {children}

      <Toaster
        dir="rtl"
        position={isDesktop ? 'bottom-left' : 'top-center'}
        richColors
        theme={theme || 'light'}
        toastOptions={{ style: { fontFamily: 'var(--k-font-sans)' } }}
      />
    </>
  )
}

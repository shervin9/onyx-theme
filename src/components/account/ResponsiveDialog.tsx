'use client'

import { useMediaQuery } from '@/utilities/useMediaQuery'
import { Dialog, type DialogProps } from '@kashi-ui/react'
import React from 'react'

/** در موبایل برگهٔ پایین (bottom sheet) و از lg به بالا پنجرهٔ وسط صفحه */
export const ResponsiveDialog = (props: Omit<DialogProps, 'placement'>) => {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  return <Dialog size="md" {...props} placement={isDesktop ? 'center' : 'bottom'} />
}

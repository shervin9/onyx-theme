'use client'

import { isFlowRoute } from '@/lib/routes'
import { usePathname } from 'next/navigation'
import React from 'react'

/** فوتر در مراحل پرداخت نمایش داده نمی‌شود (تمرکز روی تکمیل خرید). */
export const FooterGate = ({ children }: { children: React.ReactNode }) =>
  isFlowRoute(usePathname()) ? null : <>{children}</>

'use client'

import type { User } from '@/payload-types'

import { useAuth as useOnyxAuth } from '@onyx/react'

export { AuthProvider } from '@onyx/react'
export type { OtpRequestResult } from '@onyx/react'

/** کاربر جاری با تایپ کامل این فروشگاه */
export const useAuth = () => useOnyxAuth<User>()

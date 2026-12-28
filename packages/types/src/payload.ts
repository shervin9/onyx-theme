// تایپ‌دار کردن Local API برای engine و پکیج‌های فروشگاه: `import type {} from '@onyx/types/payload'`
import type {} from 'payload'

import type { Config } from './payload-types'

declare module 'payload' {
  export interface GeneratedTypes extends Config {}
}

import { useAddresses } from '@payloadcms/plugin-ecommerce/client/react'
import { apiFetch } from '@onyx/core/shared'
import { useEffect, useState } from 'react'

import { useAuth } from './auth'

/** افزونه برای «هنوز نیامده»، «ندارد» و «خطا» یکسان undefined می‌دهد؛ اینجا از هم جدا می‌شوند */
export const useAddressesStatus = (): 'empty' | 'failed' | 'loading' | 'ready' => {
  const { addresses } = useAddresses()
  const { user } = useAuth()
  const [missing, setMissing] = useState<'empty' | 'failed'>()
  const wanted = Boolean(user) && addresses === undefined

  useEffect(() => {
    if (!wanted) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    apiFetch<{ totalDocs?: number }>('/api/addresses?depth=0&limit=1')
      .then(({ totalDocs }) => {
        if (!alive) return
        if (totalDocs === 0) setMissing('empty')
        // آدرس دارد ولی افزونه نتوانسته بگیرد
        else timer = setTimeout(() => setMissing('failed'), 10_000)
      })
      .catch(() => alive && setMissing('failed'))
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [wanted])

  return addresses?.length ? 'ready' : (missing ?? 'loading')
}

import type { OrderStatus as StatusOptions } from '@/payload-types'

import { Badge, type BadgeTone } from '@kashi-ui/react'

export const statusLabels: Record<NonNullable<StatusOptions>, string> = {
  awaiting_payment: 'در انتظار تأیید پرداخت',
  cancelled: 'لغوشده',
  completed: 'ارسال‌شده',
  processing: 'در حال پردازش',
  refunded: 'مرجوع‌شده',
}

const tones: Record<NonNullable<StatusOptions>, BadgeTone> = {
  awaiting_payment: 'neutral',
  cancelled: 'error',
  completed: 'success',
  processing: 'brand',
  refunded: 'neutral',
}

type Props = {
  status: StatusOptions
  className?: string
}

/** چیپ وضعیت سفارش (کاشی Badge) */
export const OrderStatus: React.FC<Props> = ({ status, className }) => {
  if (!status) return null
  return (
    <Badge className={className} dot tone={tones[status]}>
      {statusLabels[status]}
    </Badge>
  )
}

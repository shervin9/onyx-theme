import { Icon } from '@/components/icons/Icon'
import { cn } from '@/utilities/cn'
import React from 'react'

import { LinkButton } from '../LinkButton'

/** دعوت به فعال‌سازی یادآور برای کاربرانی که هنوز یادآوری ندارند */
export const ReminderPromoCard = ({ className }: { className?: string }) => (
  <section
    className={cn(
      'relative overflow-hidden rounded-3xl bg-hero p-4 text-white shadow-card sm:p-6',
      className,
    )}
  >
    <div aria-hidden className="absolute -end-10 -top-10 size-40 rounded-full bg-brand/40 blur-2xl" />
    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10 text-white">
        <Icon name="bell" size={30} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-black sm:text-lg">یادآور رایگان بیمه و معاینهٔ فنی</p>
        <p className="mt-1 text-sm leading-7 text-white/75">
          قبل از تمام شدن بیمهٔ شخص ثالث و معاینهٔ فنی، و برای سهمیهٔ بنزین و تعویض روغن، پیامک یادآوری
          می‌گیرید.
        </p>
      </div>
      <LinkButton className="shrink-0" href="/account/reminders?new=insurance" size="lg" variant="primary">
        فعال‌سازی یادآور
      </LinkButton>
    </div>
  </section>
)

import type { Metadata } from 'next'

import { requireUser } from '@/components/account/server'
import { KASHI_FIELD_RING, PageTitle, Panel } from '@/components/account/ui'
import { AccountForm } from '@/components/forms/AccountForm'

export default async function SettingsPage() {
  await requireUser('/account/settings')

  return (
    <div>
      <PageTitle sub="نام شما روی سفارش‌ها و پیام‌ها نمایش داده می‌شود">اطلاعات حساب</PageTitle>
      <Panel className={KASHI_FIELD_RING}>
        <AccountForm />
      </Panel>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'ویرایش اطلاعات حساب کاربری.',
  robots: { index: false },
  title: 'اطلاعات حساب',
}

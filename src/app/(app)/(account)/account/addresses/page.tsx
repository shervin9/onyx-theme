import type { Metadata } from 'next'

import { AddressBook } from '@/components/account/AddressBook'
import { requireUser } from '@/components/account/server'
import { PageTitle, Panel } from '@/components/account/ui'

export default async function AddressesPage() {
  await requireUser('/account/addresses')

  return (
    <div>
      <PageTitle sub="آدرس‌های ذخیره‌شده برای ارسال سفارش‌ها">آدرس‌ها</PageTitle>
      <Panel>
        <AddressBook />
      </Panel>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'مدیریت آدرس‌های شما.',
  robots: { index: false },
  title: 'آدرس‌ها',
}

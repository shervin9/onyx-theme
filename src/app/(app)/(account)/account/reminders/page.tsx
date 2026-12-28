import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { loadMyCars, loadReminders } from '@/components/account/reminders/data'
import { RemindersPanel } from '@/components/account/reminders/RemindersPanel'
import { requireUser } from '@/components/account/server'
import { PageTitle } from '@/components/account/ui'
import { siteConfig } from '@/site.config'

type Props = { searchParams: Promise<{ new?: string | string[] }> }

export default async function RemindersPage({ searchParams }: Props) {
  if (!siteConfig.features.vehicles) notFound()
  const { onyx, user } = await requireUser('/account/reminders')
  const [cars, reminders, sp] = await Promise.all([
    loadMyCars(onyx, user),
    loadReminders(onyx, user),
    searchParams,
  ])

  return (
    <div>
      <PageTitle sub="بیمه، معاینهٔ فنی، سهمیهٔ بنزین و سرویس خودرو را به‌موقع با پیامک یادآوری می‌کنیم">
        یادآورها
      </PageTitle>
      <RemindersPanel
        cars={cars}
        initialPreset={typeof sp.new === 'string' ? sp.new : undefined}
        reminders={reminders}
      />
    </div>
  )
}

export const metadata: Metadata = {
  description: 'یادآور بیمهٔ شخص ثالث، معاینهٔ فنی، سهمیهٔ بنزین و تعویض روغن خودروی شما.',
  robots: { index: false },
  title: 'یادآورها',
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { GaragePanel } from '@/components/account/GaragePanel'
import { loadMyCars, loadReminders } from '@/components/account/reminders/data'
import { MyCarsPanel } from '@/components/account/reminders/MyCarsPanel'
import { ReminderPromoCard } from '@/components/account/reminders/ReminderPromoCard'
import { requireUser } from '@/components/account/server'
import { PageTitle, Panel } from '@/components/account/ui'
import { getVehicleCatalog } from '@/lib/vehicles'
import { siteConfig } from '@/site.config'

export default async function GaragePage() {
  if (!siteConfig.features.vehicles) notFound()
  const { onyx, user } = await requireUser('/account/garage')
  const [cars, reminders, catalog] = await Promise.all([
    loadMyCars(onyx, user),
    loadReminders(onyx, user),
    getVehicleCatalog(),
  ])

  return (
    <div className="flex flex-col gap-4">
      <PageTitle sub="خودروی اصلی شما در همهٔ صفحه‌ها برای فیلتر محصولات سازگار استفاده می‌شود">
        گاراژ من
      </PageTitle>
      <Panel title="خودروهای من">
        <MyCarsPanel cars={cars} catalog={catalog} />
      </Panel>
      {reminders.length === 0 && <ReminderPromoCard />}
      <Panel title="خودروی انتخابی در فروشگاه">
        <GaragePanel />
      </Panel>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'خودروهای ثبت‌شدهٔ شما برای نمایش محصولات سازگار و یادآورها.',
  robots: { index: false },
  title: 'گاراژ من',
}

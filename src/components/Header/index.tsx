import { getCachedGlobal } from '@/utilities/getGlobals'
import { getVehicleCatalog } from '@/lib/vehicles'
import { getCategories } from '@/lib/categories'

import { AnnouncementBar } from '@/components/AnnouncementBar'
import { HeaderClient } from './index.client'

export async function Header() {
  const [header, catalog, settings, categories] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getVehicleCatalog(),
    getCachedGlobal('shop-settings')(),
    getCategories(),
  ])

  return (
    <>
      <AnnouncementBar announcement={settings?.announcement} />
      <HeaderClient catalog={catalog} categories={categories} header={header} />
    </>
  )
}

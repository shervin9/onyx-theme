import type { Metadata } from 'next'

import { CategoriesScreen } from '@/components/listing/CategoriesScreen'
import { getCategoryTiles } from '@/lib/categories'
import { getVehicleCatalog } from '@/lib/vehicles'
import { notFound } from 'next/navigation'
import React from 'react'
import { pageMetadata } from '@/lib/seo'
import { siteConfig } from '@/site.config'
import { getSite } from '@/lib/site'

export const generateMetadata = async (): Promise<Metadata> => {
  const { name } = await getSite()
  return pageMetadata({
    description: siteConfig.features.vehicles
      ? `همهٔ دسته‌بندی‌های ${name} را ببینید یا بر اساس خودرو خرید کنید.`
      : `همهٔ دسته‌بندی‌های ${name} را ببینید.`,
    path: '/categories',
    title: 'دسته‌بندی‌ها',
  })
}

/** پارامتر اختیاری فقط برای این است که صفحه در اولین بازدید ساخته و کش شود، نه هنگام build */
export const generateStaticParams = () => []

type Args = { params: Promise<{ rest?: string[] }> }

export default async function CategoriesPage({ params }: Args) {
  if ((await params).rest) notFound()
  const [categories, catalog] = await Promise.all([getCategoryTiles(), getVehicleCatalog()])

  return <CategoriesScreen catalog={catalog} categories={categories} />
}

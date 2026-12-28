import { CategoryTiles } from '@/components/CategoryTiles'
import { Button } from '@/components/ui/button'
import { getCategories } from '@/lib/categories'
import Link from 'next/link'
import React from 'react'

export default async function NotFound() {
  const categories = await getCategories().catch(() => [])
  return (
    <div className="container py-14 lg:py-24">
      <h1 className="text-3xl font-black lg:text-4xl">این صفحه پیدا نشد</h1>
      <p className="mt-3 max-w-lg leading-7 text-muted-foreground">
        شاید نشانی عوض شده یا کالا دیگر در فروشگاه نباشد. نامش را جستجو کنید یا از دسته‌ها شروع کنید.
      </p>
      <div className="mb-12 mt-6 flex gap-3">
        <Button asChild size="lg">
          <Link href="/search">جستجو</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/shop">همهٔ محصولات</Link>
        </Button>
      </div>
      <CategoryTiles categories={categories.slice(0, 8)} />
    </div>
  )
}

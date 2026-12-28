import { Skeleton } from '@kashi-ui/react'
import React from 'react'

export const ProductGridSkeleton = ({ count = 12 }: { count?: number }) => (
  <div aria-busy className="shelf">
    <div className="-mb-px -me-px grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div className="border-b border-e p-3 sm:p-5" key={i}>
          <Skeleton className="aspect-square w-full rounded-lg" height="auto" width="100%" />
          <div className="flex h-32 flex-col gap-3 pt-4">
            <Skeleton height={10} width="35%" />
            <Skeleton height={12} width="90%" />
            <Skeleton height={12} width="60%" />
            <Skeleton className="mt-2" height={16} width="45%" />
          </div>
        </div>
      ))}
    </div>
  </div>
)

/** اسکلت صفحهٔ فهرست: AppBar و نوار فیلتر (موبایل)، سایدبار و نوار ابزار (دسکتاپ) و شبکهٔ کارت‌ها. */
export const ListingSkeleton = ({ title = 'فروشگاه' }: { title?: string }) => (
  <>
    <div className="sticky top-0 z-40 border-b bg-card lg:hidden">
      <div className="container flex h-14 items-center gap-2">
        <Skeleton circle height={32} width={32} />
        <span className="flex-1 text-[15px] font-bold">{title}</span>
        <Skeleton height={32} width={32} />
        <Skeleton height={32} width={32} />
      </div>
    </div>
    <div className="border-b bg-card lg:hidden">
      <div className="container flex gap-2 py-2">
        <Skeleton className="flex-1 rounded-xl" height={44} width="100%" />
        <Skeleton className="flex-1 rounded-xl" height={44} width="100%" />
      </div>
    </div>

    <div className="container py-3 lg:py-8">
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-12">
        <aside className="hidden lg:block">
          <div className="flex flex-col gap-5">
            <Skeleton height={20} width="40%" />
            {Array.from({ length: 5 }, (_, i) => (
              <div className="flex flex-col gap-3" key={i}>
                <Skeleton height={16} width="55%" />
                <Skeleton height={12} width="80%" />
                <Skeleton height={12} width="65%" />
              </div>
            ))}
          </div>
        </aside>
        <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-2">
              <Skeleton className="hidden lg:block" height={24} width={160} />
              <Skeleton height={14} width={80} />
            </div>
            <Skeleton className="hidden rounded-xl lg:block" height={44} width={208} />
          </div>
          <ProductGridSkeleton />
        </div>
      </div>
    </div>
  </>
)

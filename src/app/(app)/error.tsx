'use client'

import React from 'react'

export default function Error({ retry }: { retry: () => void }) {
  return (
    <div className="mx-auto my-4 flex max-w-xl flex-col rounded-lg border border-border bg-background p-8 md:p-12">
      <h2 className="text-xl font-bold">اوه نه!</h2>
      <p className="my-2">
        در فروشگاه مشکلی پیش آمد. ممکن است این مشکل موقتی باشد؛ لطفاً دوباره تلاش کنید.
      </p>
      <button
        className="mx-auto mt-4 flex w-full items-center justify-center rounded-full bg-primary p-4 text-white hover:opacity-90"
        onClick={() => retry()}
        type="button"
      >
        تلاش دوباره
      </button>
    </div>
  )
}

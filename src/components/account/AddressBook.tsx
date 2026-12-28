'use client'

import { AddressItem } from '@/components/addresses/AddressItem'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'
import { useAddresses } from '@onyx/react'
import React from 'react'

import { EmptyState } from './ui'

/** دفترچهٔ آدرس: هر آدرس در یک کارت با ویرایش، و دکمهٔ افزودن آدرس جدید. */
export const AddressBook = () => {
  const { addresses } = useAddresses()

  if (!addresses?.length) {
    return (
      <EmptyState
        action={<CreateAddressModal />}
        icon="map-pin"
        text="با ذخیرهٔ آدرس، خریدهای بعدی سریع‌تر تمام می‌شود."
        title="هنوز آدرسی ثبت نکرده‌اید"
      />
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {addresses.map((address) => (
          <li className="rounded-2xl bg-muted/50 p-4 ring-1 ring-border/60" key={address.id}>
            <AddressItem address={address} />
          </li>
        ))}
      </ul>
      <div className="flex justify-center pt-2 lg:justify-start">
        <CreateAddressModal />
      </div>
    </div>
  )
}

'use client'

import React from 'react'
import type { Address } from '@/payload-types'
import { CreateAddressModal } from '@/components/addresses/CreateAddressModal'

type Props = {
  address: Partial<Omit<Address, 'country'>> & { country?: string } // Allow address to be partial and entirely optional as this is entirely for display purposes
  /**
   * Completely override the default actions
   */
  actions?: React.ReactNode
  /**
   * Insert elements before the actions
   */
  beforeActions?: React.ReactNode
  /**
   * Insert elements after the actions
   */
  afterActions?: React.ReactNode
  /**
   * Hide all actions
   */
  hideActions?: boolean
}

export const AddressItem: React.FC<Props> = ({
  address,
  actions,
  hideActions = false,
  beforeActions,
  afterActions,
}) => {
  if (!address) {
    return null
  }

  return (
    <div className="flex items-center">
      <div className="grow text-sm leading-7">
        <p className="font-medium">
          {address.firstName} {address.lastName}
        </p>
        <p className="text-muted-foreground">
          {[address.state, address.city].filter(Boolean).join('، ')}
          {address.addressLine1 && <>، {address.addressLine1}</>}
          {address.addressLine2 && <>، {address.addressLine2}</>}
        </p>
        <p className="text-muted-foreground">
          {address.postalCode && (
            <>
              کد پستی: <span className="ltr-nums">{address.postalCode}</span>
            </>
          )}
          {address.phone && (
            <>
              {' '}
              · موبایل: <span className="ltr-nums">{address.phone}</span>
            </>
          )}
        </p>
      </div>

      {!hideActions && (address.id || actions) && (
        <div className="shrink flex flex-col gap-2">
          {actions ? (
            actions
          ) : (
            <>
              {beforeActions}
              {address.id && (
                <CreateAddressModal
                  addressID={address.id}
                  initialData={address}
                  buttonText={'ویرایش'}
                  modalTitle={'ویرایش آدرس'}
                />
              )}
              {afterActions}
            </>
          )}
        </div>
      )}
    </div>
  )
}

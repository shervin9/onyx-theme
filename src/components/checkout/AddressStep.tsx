'use client'

import type { Address } from '@/payload-types'

import { AddressForm } from '@/components/forms/AddressForm'
import { Icon } from '@/components/icons/Icon'
import { toPersianDigits } from '@onyx/core/persian'
import { useAuth } from '@/providers/Auth'
import { cn } from '@/utilities/cn'
import { useAddresses } from '@onyx/react'
import { useRouter } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'

import { CheckoutSection, CheckoutShell } from './CheckoutShell'
import { addressLines, RadioDot } from './ui'
import { type CheckoutAddress, useCheckoutAuth, useCheckoutFlow } from './flowState'

const FORM_ID = 'checkout-address'

type FormInitial = React.ComponentProps<typeof AddressForm>['initialData']

const sameAddress = (a: CheckoutAddress, b?: CheckoutAddress) =>
  Boolean(b) &&
  (a.id && b?.id
    ? a.id === b.id
    : a.postalCode === b?.postalCode &&
      a.addressLine1 === b?.addressLine1 &&
      a.firstName === b?.firstName)

const AddressCard = ({
  active,
  address,
  onEdit,
  onSelect,
}: {
  active: boolean
  address: Address
  onEdit: () => void
  onSelect: () => void
}) => {
  const { name, place, street } = addressLines(address)
  return (
    <li
      className={cn(
        'flex items-start rounded-2xl ring-1 transition',
        active
          ? 'bg-brand-soft/60 ring-2 ring-brand'
          : 'ring-border hover:ring-muted-foreground/40',
      )}
    >
      <button
        aria-pressed={active}
        className="flex min-w-0 flex-1 items-start gap-3 p-4 text-start"
        onClick={onSelect}
        type="button"
      >
        <RadioDot active={active} />
        <span className="min-w-0 flex-1">
          <span className="mb-1 block text-sm font-bold">{place || 'آدرس'}</span>
          <span className="block text-xs leading-6 text-muted-foreground">{street}</span>
          <span className="mt-1 block text-xs text-muted-foreground">
            گیرنده: {name}
            {address.phone && <> · {toPersianDigits(address.phone)}</>}
          </span>
        </span>
      </button>
      <button
        aria-label={`ویرایش آدرس ${place}`}
        className="m-2 grid size-11 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground"
        onClick={onEdit}
        type="button"
      >
        <Icon name="edit" size={20} />
      </button>
    </li>
  )
}

/** مرحلهٔ ۲: آدرس و روش ارسال */
export const AddressStep: React.FC = () => {
  const router = useRouter()
  const auth = useCheckoutAuth()
  const { user } = useAuth()
  const { addresses } = useAddresses()
  const [flow, update, hydrated] = useCheckoutFlow()

  const isUser = auth === 'user'
  const [selectedId, setSelectedId] = useState<Address['id']>()
  // 'new' یا id آدرسی که در حال ویرایش است
  const [editing, setEditing] = useState<'new' | Address['id']>()

  // مهمانی که موبایل نداده به مرحلهٔ اول برمی‌گردد
  useEffect(() => {
    if (hydrated && auth === 'guest' && !flow.mobile) router.replace('/checkout')
  }, [auth, flow.mobile, hydrated, router])

  // آدرس قبلاً انتخاب‌شده، وگرنه اولین آدرس ذخیره‌شده
  const selected = useMemo(() => {
    if (!addresses?.length) return undefined
    return (
      addresses.find((a) => a.id === selectedId) ??
      addresses.find((a) => sameAddress(a, flow.address)) ??
      addresses[0]
    )
  }, [addresses, flow.address, selectedId])

  const hasSaved = Boolean(addresses?.length)
  // مهمان یا کاربر بدون آدرس: فرم آدرس خودِ این مرحله است و دکمهٔ «ادامه» آن را ارسال می‌کند
  const formIsStep = !isUser || !hasSaved

  const goNext = (address: CheckoutAddress) => {
    // آدرس که عوض شود، قیمت ارسال در مرحلهٔ پرداخت دوباره استعلام می‌شود
    update({ address, shippingQuote: undefined })
    router.push('/checkout/payment')
  }

  const guestInitial: FormInitial = {
    ...(flow.address as FormInitial),
    phone: flow.address?.phone || flow.mobile || '',
  } as FormInitial

  // گیرندهٔ پیش‌فرض خودِ کاربر است تا نام و موبایلش را دوباره ننویسد
  const [firstName = '', ...lastName] = (user?.name ?? '').trim().split(/\s+/)
  const userInitial = {
    firstName,
    lastName: lastName.join(' '),
    phone: user?.mobile ?? '',
  } as FormInitial

  // پلاگین فروشگاه وقتی کاربر آدرسی ندارد addresses را undefined نگه می‌دارد (نه [])؛
  // پس «بدون آدرس» را جدا بررسی می‌کنیم تا مرحله در حالت بارگذاری گیر نکند
  const [noSavedAddresses, setNoSavedAddresses] = useState(false)
  useEffect(() => {
    if (!isUser || addresses !== undefined) return
    let alive = true
    fetch('/api/addresses?depth=0&limit=1', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: { totalDocs?: number }) => alive && setNoSavedAddresses(data.totalDocs === 0))
      .catch(() => alive && setNoSavedAddresses(true))
    return () => {
      alive = false
    }
  }, [addresses, isUser])

  const loading =
    auth === 'loading' || !hydrated || (isUser && addresses === undefined && !noSavedAddresses)

  return (
    <CheckoutShell
      backHref={isUser ? '/cart' : '/checkout'}
      cta={
        formIsStep
          ? { disabled: loading, form: FORM_ID, label: 'ادامه و انتخاب روش پرداخت' }
          : {
              disabled: !selected || editing !== undefined,
              label: 'ادامه و انتخاب روش پرداخت',
              onClick: () => selected && goNext(selected),
            }
      }
      step={1}
      title="آدرس و ارسال"
    >
      {loading ? (
        <div
          aria-label="در حال بارگذاری"
          className="h-80 animate-pulse rounded-3xl bg-card"
          role="status"
        />
      ) : (
        <>
          <CheckoutSection title={formIsStep ? 'آدرس تحویل سفارش' : 'انتخاب آدرس'}>
            {formIsStep ? (
              <AddressForm
                callback={goNext}
                hideSubmit
                id={FORM_ID}
                initialData={isUser ? userInitial : guestInitial}
                skipSubmission={!isUser}
              />
            ) : (
              <>
                <ul className="flex flex-col gap-3">
                  {addresses!.map((address) =>
                    editing === address.id ? (
                      <li className="rounded-2xl p-4 ring-2 ring-brand" key={address.id}>
                        <p className="mb-4 text-sm font-bold">ویرایش آدرس</p>
                        <AddressForm
                          addressID={address.id}
                          callback={(data) => {
                            setEditing(undefined)
                            if (sameAddress(address, flow.address)) {
                              update({ address: { ...address, ...data } })
                            }
                          }}
                          initialData={address as FormInitial}
                          onCancel={() => setEditing(undefined)}
                          submitLabel="ذخیرهٔ تغییرات"
                        />
                      </li>
                    ) : (
                      <AddressCard
                        active={selected?.id === address.id}
                        address={address}
                        key={address.id}
                        onEdit={() => setEditing(address.id)}
                        onSelect={() => setSelectedId(address.id)}
                      />
                    ),
                  )}
                </ul>

                {editing === 'new' ? (
                  <div className="rounded-2xl p-4 ring-2 ring-brand">
                    <p className="mb-4 text-sm font-bold">آدرس جدید</p>
                    <AddressForm
                      callback={(data) => {
                        setEditing(undefined)
                        setSelectedId(undefined)
                        // آدرس تازه انتخاب می‌شود؛ پس از تازه‌سازی فهرست با محتوا پیدا می‌شود
                        update({ address: data })
                      }}
                      onCancel={() => setEditing(undefined)}
                    />
                  </div>
                ) : (
                  <button
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border text-sm font-bold text-brand-text transition hover:border-brand hover:bg-brand-soft/50"
                    onClick={() => setEditing('new')}
                    type="button"
                  >
                    <Icon name="plus" size={20} />
                    افزودن آدرس جدید
                  </button>
                )}
              </>
            )}
          </CheckoutSection>
        </>
      )}
    </CheckoutShell>
  )
}

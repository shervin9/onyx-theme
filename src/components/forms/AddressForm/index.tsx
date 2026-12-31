'use client'
import React, { useCallback, useState } from 'react'
import { useAddresses } from '@onyx/react'
import { useAuth } from '@/providers/Auth'
import { useSite } from '@/providers/Site'
import { Address, Config } from '@/payload-types'
import {
  Button,
  CitySelect,
  Input,
  MobileInput,
  ProvinceSelect,
} from '@kashi-ui/react'
import { deepMerge } from '@/lib/safe'
import { POSTAL_CODE_LENGTH, PostalCodeField } from './PostalCodeField'

type AddressFormValues = {
  firstName: string
  lastName: string
  phone: string
  state: string
  city: string
  addressLine1: string
  addressLine2: string
  postalCode: string
  country: 'IR'
}

type Props = {
  addressID?: Config['db']['defaultIDType']
  initialData?: Omit<Address, 'country' | 'id' | 'updatedAt' | 'createdAt'> & { country?: string }
  callback?: (data: Partial<Address>) => void
  /**
   * If true, the form will not submit to the API.
   */
  skipSubmission?: boolean
  /** id فرم، تا دکمه‌ای بیرون از فرم (مثلاً نوار پایین مراحل پرداخت) آن را ارسال کند */
  id?: string
  /** دکمهٔ ثبت داخل فرم نمایش داده نشود */
  hideSubmit?: boolean
  submitLabel?: string
  /** دکمهٔ «انصراف» کنار دکمهٔ ثبت */
  onCancel?: () => void
}

type Errors = Partial<Record<keyof AddressFormValues, string>>

/** فرم آدرس ایرانی: استان، شهرِ همان استان، نشانی، پلاک/واحد، کد پستی ده‌رقمی و موبایل گیرنده. */
export const AddressForm: React.FC<Props> = ({
  addressID,
  initialData,
  callback,
  skipSubmission,
  id,
  hideSubmit,
  submitLabel = 'ثبت آدرس',
  onCancel,
}) => {
  const { createAddress, updateAddress } = useAddresses()
  const { user } = useAuth()
  const { sms } = useSite()
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string>()
  const [phoneValid, setPhoneValid] = useState(Boolean(initialData?.phone))
  const [values, setValues] = useState<AddressFormValues>({
    addressLine1: initialData?.addressLine1 ?? '',
    addressLine2: initialData?.addressLine2 ?? '',
    city: initialData?.city ?? '',
    country: 'IR',
    firstName: initialData?.firstName ?? '',
    lastName: initialData?.lastName ?? '',
    phone: initialData?.phone ?? '',
    postalCode: initialData?.postalCode ?? '',
    state: initialData?.state ?? '',
  })

  /** با اولین تغییر هر فیلد، خطای همان فیلد هم پاک می‌شود */
  const set = <K extends keyof AddressFormValues>(key: K, value: AddressFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev))
  }

  const postalCodeError =
    values.postalCode.length === POSTAL_CODE_LENGTH ? undefined : 'کد پستی باید ۱۰ رقم باشد.'

  const validate = (): Errors => {
    const next: Errors = {}
    if (!values.firstName.trim()) next.firstName = 'نام را وارد کنید.'
    if (!values.lastName.trim()) next.lastName = 'نام خانوادگی را وارد کنید.'
    if (!phoneValid) next.phone = 'شمارهٔ موبایل معتبر وارد کنید.'
    if (!values.state) next.state = 'استان را انتخاب کنید.'
    if (!values.city) next.city = 'شهر را انتخاب کنید.'
    if (!values.addressLine1.trim()) next.addressLine1 = 'نشانی را وارد کنید.'
    if (postalCodeError) next.postalCode = postalCodeError
    return next
  }

  const onSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      e.stopPropagation()
      const nextErrors = validate()
      setErrors(nextErrors)
      if (Object.keys(nextErrors).length) return

      setSubmitting(true)
      setSubmitError(undefined)
      try {
        const newData = deepMerge((initialData || {}) as Record<string, unknown>, values as Record<string, unknown>) as Partial<Address>

        if (!skipSubmission) {
          if (addressID) await updateAddress(addressID, newData)
          // پلاگین مالک آدرس را فقط برای نقش «مشتری» خودکار تنظیم می‌کند؛ برای مدیر هم صریح می‌دهیم
          else await createAddress(user ? { ...newData, customer: user.id } : newData)
        }

        callback?.(newData)
      } catch {
        setSubmitError('ذخیرهٔ آدرس ناموفق بود. دوباره تلاش کنید.')
      } finally {
        setSubmitting(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, phoneValid, initialData, skipSubmission, callback, addressID, updateAddress, createAddress, user],
  )

  return (
    <form className="flex flex-col gap-4" id={id} noValidate onSubmit={onSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          autoComplete="given-name"
          error={errors.firstName}
          label="نام گیرنده"
          onChange={(e) => set('firstName', e.target.value)}
          required
          value={values.firstName}
        />
        <Input
          autoComplete="family-name"
          error={errors.lastName}
          label="نام خانوادگی"
          onChange={(e) => set('lastName', e.target.value)}
          required
          value={values.lastName}
        />
      </div>

      <MobileInput
        error={errors.phone}
        hint={
          sms
            ? 'کد رهگیری و وضعیت سفارش به این شماره پیامک می‌شود.'
            : 'برای هماهنگی تحویل و پیگیری سفارش.'
        }
        label="موبایل گیرنده"
        onValueChange={(phone, isValid) => {
          set('phone', phone)
          setPhoneValid(isValid)
        }}
        required
        value={values.phone}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <ProvinceSelect
          error={errors.state}
          label="استان"
          onChange={(state) => {
            set('state', state ?? '')
            // شهرِ استان قبلی، هزینهٔ ارسال و مقصد را اشتباه می‌کند
            if ((state ?? '') !== values.state) set('city', '')
          }}
          required
          value={values.state || null}
        />
        <CitySelect
          error={errors.city}
          label="شهر"
          onChange={(city, province) => {
            set('city', city ?? '')
            if (province && !values.state) set('state', province)
          }}
          province={values.state || null}
          required
          value={values.city || null}
        />
      </div>

      <Input
        autoComplete="street-address"
        error={errors.addressLine1}
        label="نشانی پستی"
        onChange={(e) => set('addressLine1', e.target.value)}
        placeholder="خیابان، کوچه، ..."
        required
        value={values.addressLine1}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="پلاک و واحد"
          onChange={(e) => set('addressLine2', e.target.value)}
          optional
          value={values.addressLine2}
        />
        <PostalCodeField
          error={errors.postalCode}
          onBlur={() => {
            if (values.postalCode) setErrors((prev) => ({ ...prev, postalCode: postalCodeError }))
          }}
          onValueChange={(postalCode) => set('postalCode', postalCode)}
          value={values.postalCode}
        />
      </div>

      {submitError && (
        <p className="text-sm text-destructive-foreground" role="alert">
          {submitError}
        </p>
      )}

      {!hideSubmit && (
        <div className="flex flex-wrap gap-2">
          <Button loading={submitting} size="lg" type="submit" variant="primary">
            {submitLabel}
          </Button>
          {onCancel && (
            <Button onClick={onCancel} size="lg" type="button" variant="secondary">
              انصراف
            </Button>
          )}
        </div>
      )}
    </form>
  )
}

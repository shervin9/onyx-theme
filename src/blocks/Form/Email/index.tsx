import type { EmailField } from '@payloadcms/plugin-form-builder/types'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import React from 'react'

import { type FormFieldProps, requiredMessage } from '../types'
import { Width } from '../Width'
import { FormItem } from '@/components/forms/FormItem'
import { FormError } from '@/components/forms/FormError'

export const Email: React.FC<EmailField & Pick<FormFieldProps, 'errors' | 'register'>> = ({
  name,
  defaultValue,
  errors,
  label,
  register,
  required: requiredFromProps,
  width,
}) => {
  return (
    <Width width={width}>
      <FormItem>
        <Label htmlFor={name}>{label}</Label>
        <Input
          defaultValue={defaultValue}
          id={name}
          type="text"
          {...register(name, {
            pattern: { message: 'ایمیل را درست وارد کنید؛ مثل name@example.com', value: /^\S[^\s@]*@\S+$/ },
            required: requiredFromProps ? requiredMessage(label, name) : undefined,
          })}
        />

        {errors?.[name]?.message && typeof errors?.[name]?.message === 'string' && (
          <FormError message={errors?.[name]?.message} />
        )}
      </FormItem>
    </Width>
  )
}

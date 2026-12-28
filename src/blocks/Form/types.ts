import type { Control, FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form'

/** props مشترکی که فرم به همهٔ فیلدها می‌دهد */
export type FormFieldProps = {
  control: Control<FieldValues>
  errors: Partial<FieldErrorsImpl<FieldValues>>
  register: UseFormRegister<FieldValues>
}

/** پیام خطای «الزامی» برای فیلد */
export const requiredMessage = (label?: string | null, name?: string) =>
  `${label || name} الزامی است.`

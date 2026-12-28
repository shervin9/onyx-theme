type Props = {
  date: string
  format?: string
}

const formatter = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeZone: 'Asia/Tehran' })

export const formatDateTime = ({ date }: Props): string => {
  if (!date) return ''

  return formatter.format(new Date(date))
}

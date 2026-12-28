import type { Metadata } from 'next'


import { LogoutPage } from './LogoutPage'

export default function Logout() {
  return (
    <div className="container py-8 lg:py-16">
      <div className="surface mx-auto w-full max-w-md p-5 text-center sm:p-8">
        <LogoutPage />
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'از حساب کاربری خود خارج شدید.',
  robots: { index: false },
  title: 'خروج',
}

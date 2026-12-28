'use client'

import React from 'react'

import { useLocalStorage } from '@/utilities/useLocalStorage'

import { useTheme } from '..'
import { themeLocalStorageKey } from '../shared'

/** کلید روشن/تیره؛ متن دکمه حالتی است که با لمس فعال می‌شود. پیش‌فرض سایت روشن است. */
export const ThemeSelector: React.FC = () => {
  const { setTheme } = useTheme()
  const [stored, setStored] = useLocalStorage(themeLocalStorageKey)
  const next = stored === 'dark' ? 'light' : 'dark'

  return (
    <button
      className="min-h-11 text-sm text-white/70 transition-colors hover:text-white"
      onClick={() => {
        setTheme(next)
        setStored(next)
      }}
      type="button"
    >
      {next === 'dark' ? 'حالت تیره' : 'حالت روشن'}
    </button>
  )
}

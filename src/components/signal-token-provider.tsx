'use client'

import { useEffect } from 'react'
import { set_signal_jwt_provider } from '@devalon.dev/credits/signals'

export function SignalTokenProvider(): null {
  useEffect(() => {
    set_signal_jwt_provider(async () => {
      const response = await fetch('/api/signal-tkn', { cache: 'no-store' })
      if (!response.ok) throw new Error('token mint failed')
      return response.text()
    })
  }, [])

  return null
}

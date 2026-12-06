'use client'

import { signal } from '@devalon.dev/credits/signals'
import { TRACKING_LOGS } from './config'

type Params = Record<string, unknown>

function safeParams(params?: Params): Params | undefined {
  if (!params) return undefined
  const out: Params = {}
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    out[key] = value
  }
  return out
}

export function emitMeta(
  name: string,
  params?: Params,
  options?: { eventId?: string; userData?: Record<string, string | undefined> },
): void {
  try {
    signal.meta.emit(
      name,
      safeParams(params),
      {
        logs: TRACKING_LOGS,
        ...(options?.eventId ? { eventId: options.eventId } : {}),
        ...(options?.userData ? { userData: options.userData } : {}),
      },
    )
  } catch (error) {
    if (TRACKING_LOGS) console.warn('[tracking] meta emit failed', name, error)
  }
}

export function emitGoogle(name: string, params?: Params): void {
  try {
    signal.google.emit(name, safeParams(params), { logs: TRACKING_LOGS })
  } catch (error) {
    if (TRACKING_LOGS) console.warn('[tracking] google emit failed', name, error)
  }
}

'use client'

import { useEffect } from 'react'
import { trackProductViewed } from '@/lib/tracking'

export function TrackProductView({
  id,
  slug,
  name,
  type,
  priceMdl,
}: {
  id: number | string
  slug: string
  name: string
  type: string
  priceMdl: number
}): null {
  useEffect(() => {
    trackProductViewed({ id, slug, name, type, priceMdl })
  }, [id, slug, name, type, priceMdl])

  return null
}

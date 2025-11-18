'use client'

import { useState } from 'react'
import { X, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function DevelopmentBanner() {
  const [isVisible, setIsVisible] = useState(() => {
    // Check if banner was dismissed before
    if (typeof window !== 'undefined') {
      return localStorage.getItem('development-banner-dismissed') !== 'true'
    }
    return true
  })

  const handleClose = () => {
    setIsVisible(false)
    localStorage.setItem('development-banner-dismissed', 'true')
  }

  if (!isVisible) {
    return null
  }

  return (
    <div className="bg-amber-500 text-white px-4 py-3 relative">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm font-medium">
            The website is still under development. Some functionality might not work yet.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClose}
          className="text-white hover:bg-amber-600 h-8 w-8 p-0 flex-shrink-0"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close development banner</span>
        </Button>
      </div>
    </div>
  )
}

'use client'

import { AnimatePresence } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { ErrorBoundary } from '@/components/error-boundary'
import { Footer } from '@/components/footer'
import { DevelopmentBanner } from '@/components/ui/development-banner'

export function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <ErrorBoundary>
      <DevelopmentBanner />
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        disableTransitionOnChange={true}
      >
        <AnimatePresence mode="wait" initial={false}>
          <div key={pathname}>{children}</div>
        </AnimatePresence>
        <Footer />
      </ThemeProvider>
    </ErrorBoundary>
  )
}

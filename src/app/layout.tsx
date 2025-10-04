'use client'

import type { Metadata } from 'next'
import { Poppins, Inter } from 'next/font/google'
import { AnimatePresence } from 'framer-motion'
import { usePathname } from 'next/navigation'
import './globals.css'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { ErrorBoundary } from '@/components/error-boundary'
import { Footer } from '@/components/footer'

const poppins = Poppins({
  variable: '--font-headline',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

const inter = Inter({
  variable: '--font-body',
  subsets: ['latin'],
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const pathname = usePathname()

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.variable} ${inter.variable} antialiased`}>
        <ErrorBoundary>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            disableTransitionOnChange={false}
          >
            <AnimatePresence mode="wait" initial={false}>
              <div key={pathname}>{children}</div>
            </AnimatePresence>
            <Footer />
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}

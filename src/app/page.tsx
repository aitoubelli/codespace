import { Suspense } from 'react'
import { ArticleGrid } from '@/components/article-grid'
import { Header } from '@/components/header'
import { Hero } from '@/components/hero'

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <section className="container mx-auto px-4 py-8">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Latest Articles
          </h2>
          <Suspense
            fallback={<div className="text-center">Loading articles...</div>}
          >
            <ArticleGrid />
          </Suspense>
        </section>
      </main>
    </div>
  )
}

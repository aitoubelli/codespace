import { Header } from '@/components/header'
import { Hero } from '@/components/hero'
import { ContentTabs } from '@/components/content-tabs'

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <ContentTabs />
      </main>
    </div>
  )
}

'use client'

import { ArticleGrid } from './article-grid'
import { Tabs } from './ui/tabs'

const tabs = [
  {
    title: 'Latest Articles',
    value: 'latest',
    content: <ArticleGrid type="latest" />,
  },
  {
    title: 'Popular This Week',
    value: 'popularWeek',
    content: <ArticleGrid type="popularWeek" />,
  },
  {
    title: 'Popular This Month',
    value: 'popularMonth',
    content: <ArticleGrid type="popularMonth" />,
  },
]

export function ContentTabs() {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 py-8">
      <Tabs
        tabs={tabs}
        containerClassName="flex flex-row items-center justify-center [perspective:1000px] relative overflow-auto sm:overflow-visible no-visible-scrollbar max-w-full w-full mb-8"
        activeTabClassName="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/30 rounded-full shadow-lg"
        tabClassName="relative px-6 py-3 rounded-full font-medium text-foreground hover:text-primary transition-all duration-300 hover:scale-105"
        contentClassName="w-full"
      />
    </section>
  )
}

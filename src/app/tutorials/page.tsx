'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Grid,
  List,
  ArrowUp,
  Play,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArticleCard } from '@/components/article-card'
import { ArticleListItem } from '@/components/article-list-item'
import { LoadingSkeleton } from '@/components/loading-skeleton'
import { EmptyState } from '@/components/empty-state'
import { Header } from '@/components/header'
import { foremAPI } from '@/lib/forem-api'
import type { ArticleIndex } from '@/types/forem-api'

type ViewMode = 'grid' | 'list'

export default function TutorialsPage() {
  const [articles, setArticles] = useState<ArticleIndex[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  // UI State
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [showBackToTop, setShowBackToTop] = useState(false)

  const fetchTutorials = useCallback(async (reset = false) => {
    setLoading(true)
    setError(null)

    const response = await foremAPI.getTutorialArticles(
      reset ? 1 : page,
      20
    )

    if (response.error) {
      setError(response.error)
    } else if (response.data) {
      setArticles(prev => (reset ? response.data! : [...prev, ...response.data!]))
      setHasMore(response.data!.length > 0)
      if (reset) setPage(2)
      else setPage(prev => prev + 1)
    }

    setLoading(false)
  }, [page])

  useEffect(() => {
    fetchTutorials(true)
  }, [])

  // Load view preference from localStorage
  useEffect(() => {
    const savedView = localStorage.getItem('tutorials-view-mode') as ViewMode
    if (savedView) {
      setViewMode(savedView)
    }
  }, [])

  // Save view preference to localStorage
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode)
    localStorage.setItem('tutorials-view-mode', mode)
  }

  // Handle scroll for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const pageVariants = {
    initial: {
      opacity: 0,
      x: 20,
    },
    in: {
      opacity: 1,
      x: 0,
    },
    out: {
      opacity: 0,
      x: -20,
    },
  }

  const pageTransition = {
    type: 'tween' as const,
    ease: 'anticipate' as const,
    duration: 0.4,
  }

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="min-h-screen bg-background"
    >
      <Header />
      {/* Header Section */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-500 rounded-lg">
              <Play className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold">Tutorials</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Learn with video tutorials from the community
          </p>
        </div>
      </div>

      {/* Control Bar */}
      <div className="border-b bg-background sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
            {/* View Mode */}
            <div className="flex items-center gap-2 ml-auto">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => handleViewModeChange('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => handleViewModeChange('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="container mx-auto px-4 py-8">
        {loading && articles.length === 0 ? (
          <LoadingSkeleton viewMode={viewMode} />
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-destructive">{error}</p>
            <Button onClick={() => fetchTutorials(true)} className="mt-4">
              Try Again
            </Button>
          </div>
        ) : articles.length > 0 ? (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {articles.map(article => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map(article => (
                  <ArticleListItem key={article.id} article={article} />
                ))}
              </div>
            )}
            {hasMore && (
              <div className="text-center mt-8">
                <Button onClick={() => fetchTutorials()} disabled={loading}>
                  {loading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            )}
          </>
        ) : (
          <EmptyState />
        )}
      </div>

      {/* Back to Top Button */}
      {showBackToTop && (
        <Button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-8 z-50"
          size="icon"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      )}
    </motion.div>
  )
}

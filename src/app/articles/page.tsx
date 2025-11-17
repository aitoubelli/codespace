'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  Search,
  Grid,
  List,
  ArrowUp,
  X,
  Hash,
  TrendingUp,
  Clock,
  MessageSquare,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ArticleCard } from '@/components/article-card'
import { ArticleListItem } from '@/components/article-list-item'
import { LoadingSkeleton } from '@/components/loading-skeleton'
import { EmptyState } from '@/components/empty-state'
import { Header } from '@/components/header'
import { foremAPI } from '@/lib/forem-api'
import type { ArticleIndex, ArticlesQuery } from '@/types/forem-api'

type ViewMode = 'grid' | 'list'
type SortOption = 'popular' | 'latest' | 'most_comments'

function ArticlesPageContent() {
  const searchParams = useSearchParams()
  const [articles, setArticles] = useState<ArticleIndex[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  // UI State
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [sortBy, setSortBy] = useState<SortOption>('popular')
  const [searchQuery, setSearchQuery] = useState('')
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const fetchArticles = useCallback(async (reset = false) => {
    setLoading(true)
    setError(null)

    const query: ArticlesQuery = {
      page: reset ? 1 : page,
      per_page: 20,
    }

    if (searchQuery) {
      query.tag = searchQuery
    }

    if (selectedTags.length > 0) {
      query.tags = selectedTags.join(',')
    }

    let response
    if (sortBy === 'latest') {
      response = await foremAPI.getLatestArticles(query.page, query.per_page)
    } else {
      response = await foremAPI.getArticles(query)
    }

    if (response.error) {
      setError(response.error)
    } else if (response.data) {
      let sortedData = response.data!
      if (sortBy === 'most_comments') {
        sortedData = [...response.data!].sort((a, b) => b.comments_count - a.comments_count)
      }
      setArticles(prev => (reset ? sortedData : [...prev, ...sortedData]))
      setHasMore(response.data.length > 0)
      if (reset) setPage(2)
      else setPage(prev => prev + 1)
    }

    setLoading(false)
  }, [page, searchQuery, selectedTags, sortBy])

  useEffect(() => {
    fetchArticles(true)
  }, [sortBy, selectedTags, searchQuery])

  // Load view preference from localStorage
  useEffect(() => {
    const savedView = localStorage.getItem('articles-view-mode') as ViewMode
    if (savedView) {
      setViewMode(savedView)
    }
  }, [])

  // Save view preference to localStorage
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode)
    localStorage.setItem('articles-view-mode', mode)
  }

  // Handle scroll for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Read tag from URL params
  useEffect(() => {
    const tag = searchParams.get('tag')
    if (tag) {
      setSearchQuery(tag)
    }
  }, [searchParams])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchArticles(true)
  }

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
          <h1 className="text-4xl font-bold mb-2">Articles</h1>
          <p className="text-muted-foreground text-lg">
            Browse articles from the community
          </p>
        </div>
      </div>

      {/* Control Bar */}
      <div className="border-b bg-background sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search articles by tag..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </form>

            {/* Sort Dropdown */}
            <Select
              value={sortBy}
              onValueChange={(value: SortOption) => setSortBy(value)}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">
                  <div className="flex items-center">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Popular
                  </div>
                </SelectItem>
                <SelectItem value="latest">
                  <div className="flex items-center">
                    <Clock className="mr-2 h-4 w-4" />
                    Latest
                  </div>
                </SelectItem>
                <SelectItem value="most_comments">
                  <div className="flex items-center">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Most Comments
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

            {/* View Mode */}
            <div className="flex items-center gap-2">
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

      {/* Quick Filter Tags */}
      <div className="border-b bg-background/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground mr-2">
              Popular tags:
            </span>
            {['ai', 'ux', 'nextjs', 'security', 'react', 'javascript'].map((tag) => (
              <Badge
                key={tag}
                variant={searchQuery === tag ? 'default' : 'secondary'}
                className="cursor-pointer hover:bg-primary/80 transition-colors"
                onClick={() => setSearchQuery(tag)}
              >
                {tag}
              </Badge>
            ))}
            <Link
              href="/tags"
              className="text-sm text-primary hover:text-primary/80 underline ml-4"
            >
              View all tags
            </Link>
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
            <Button onClick={() => fetchArticles(true)} className="mt-4">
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
                <Button onClick={() => fetchArticles()} disabled={loading}>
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

export default function ArticlesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background"><div className="container mx-auto px-4 py-8"><div className="text-center">Loading articles...</div></div></div>}>
      <ArticlesPageContent />
    </Suspense>
  )
}

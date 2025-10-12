'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Grid,
  List,
  ArrowUp,
  Mic,
  Play,
  Clock,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoadingSkeleton } from '@/components/loading-skeleton'
import { EmptyState } from '@/components/empty-state'
import { Header } from '@/components/header'
import { foremAPI } from '@/lib/forem-api'
import type { PodcastEpisode } from '@/types/forem-api'

type ViewMode = 'grid' | 'list'

export default function PodcastsPage() {
  const [episodes, setEpisodes] = useState<PodcastEpisode[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  // UI State
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [showBackToTop, setShowBackToTop] = useState(false)

  const fetchPodcasts = useCallback(async (reset = false) => {
    setLoading(true)
    setError(null)

    const response = await foremAPI.getPodcastEpisodes(
      reset ? 1 : page,
      20
    )

    if (response.error) {
      setError(response.error)
    } else if (response.data) {
      setEpisodes(prev => (reset ? response.data! : [...prev, ...response.data!]))
      setHasMore(response.data!.length > 0)
      if (reset) setPage(2)
      else setPage(prev => prev + 1)
    }

    setLoading(false)
  }, [page])

  useEffect(() => {
    fetchPodcasts(true)
  }, [])

  // Load view preference from localStorage
  useEffect(() => {
    const savedView = localStorage.getItem('podcasts-view-mode') as ViewMode
    if (savedView) {
      setViewMode(savedView)
    }
  }, [])

  // Save view preference to localStorage
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode)
    localStorage.setItem('podcasts-view-mode', mode)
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
            <div className="p-2 bg-purple-500 rounded-lg">
              <Mic className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold">Podcasts</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Listen to podcast episodes from the community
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
        {loading && episodes.length === 0 ? (
          <LoadingSkeleton viewMode={viewMode} />
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-destructive">{error}</p>
            <Button onClick={() => fetchPodcasts(true)} className="mt-4">
              Try Again
            </Button>
          </div>
        ) : episodes.length > 0 ? (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {episodes.map(episode => (
                  <PodcastCard key={episode.id} episode={episode} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {episodes.map(episode => (
                  <PodcastListItem key={episode.id} episode={episode} />
                ))}
              </div>
            )}
            {hasMore && (
              <div className="text-center mt-8">
                <Button onClick={() => fetchPodcasts()} disabled={loading}>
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

function PodcastCard({ episode }: { episode: PodcastEpisode }) {
  return (
    <div className="bg-card rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-video bg-muted relative">
        <img
          src={episode.image_url}
          alt={episode.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          <Button size="icon" className="rounded-full">
            <Play className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">
          {episode.title}
        </h3>
        <p className="text-muted-foreground text-sm mb-3 line-clamp-3">
          {episode.description}
        </p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Mic className="h-3 w-3" />
            <span>{episode.podcast.title}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{new Date(episode.published_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function PodcastListItem({ episode }: { episode: PodcastEpisode }) {
  return (
    <div className="flex gap-6 p-6 border rounded-lg bg-card hover:shadow-md transition-shadow">
      <div className="flex-shrink-0">
        <div className="w-32 h-24 bg-muted rounded-lg overflow-hidden relative">
          <img
            src={episode.image_url}
            alt={episode.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <Button size="icon" className="rounded-full w-8 h-8">
              <Play className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
      <div className="flex-grow min-w-0">
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">
          {episode.title}
        </h3>
        <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
          {episode.description}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Mic className="h-3 w-3" />
            <span>{episode.podcast.title}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{new Date(episode.published_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

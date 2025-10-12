'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Hash, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingSkeleton } from '@/components/loading-skeleton'
import { Header } from '@/components/header'
import { foremAPI } from '@/lib/forem-api'
import type { Tag } from '@/types/forem-api'

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const router = useRouter()

  const fetchTags = async (reset = false) => {
    setLoading(true)
    setError(null)

    const response = await foremAPI.getTags(reset ? 1 : page, 50)

    if (response.error) {
      setError(response.error)
    } else if (response.data) {
      setTags(prev => (reset ? response.data! : [...prev, ...response.data!]))
      setHasMore(response.data!.length === 50)
      if (reset) setPage(2)
      else setPage(prev => prev + 1)
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchTags(true)
  }, [])

  const handleTagClick = (tagName: string) => {
    // Navigate to articles page with tag filter
    router.push(`/articles?tag=${encodeURIComponent(tagName)}`)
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
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="hover:bg-accent"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-4xl font-bold">Tags</h1>
              <p className="text-muted-foreground text-lg">
                Browse all available tags
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="container mx-auto px-4 py-8">
        {loading && tags.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="h-12 bg-muted animate-pulse rounded-md" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-destructive">{error}</p>
            <Button onClick={() => fetchTags(true)} className="mt-4">
              Try Again
            </Button>
          </div>
        ) : tags.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {tags.map(tag => (
                <Badge
                  key={tag.id}
                  variant="outline"
                  className="h-12 flex items-center justify-center cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors text-sm font-medium"
                  onClick={() => handleTagClick(tag.name)}
                  style={{
                    backgroundColor: tag.bg_color_hex ? `${tag.bg_color_hex}20` : undefined,
                    borderColor: tag.bg_color_hex || undefined,
                    color: 'white',
                  }}
                >
                  <Hash className="h-3 w-3 mr-1" />
                  {tag.name}
                </Badge>
              ))}
            </div>
            {hasMore && (
              <div className="text-center mt-8">
                <Button onClick={() => fetchTags()} disabled={loading}>
                  {loading ? 'Loading...' : 'Load More Tags'}
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No tags found</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}

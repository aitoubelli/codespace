'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Bookmark, Copy } from 'lucide-react'
import { foremAPI } from '@/lib/forem-api'
import type { ArticleIndex } from '@/types/forem-api'
import { Button } from '@/components/ui/button'
import { BackgroundGradient } from '@/components/ui/background-gradient'

type ArticleType = 'latest' | 'popularWeek' | 'popularMonth'

interface ArticleGridProps {
  type: ArticleType
}

export function ArticleGrid({ type }: ArticleGridProps) {
  const [articles, setArticles] = useState<ArticleIndex[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [savedArticles, setSavedArticles] = useState<Set<number>>(new Set())

  const fetchArticles = async (pageNum: number, append = false) => {
    try {
      let response
      if (type === 'latest') {
        response = await foremAPI.getLatestArticles(pageNum, 12)
      } else {
        // For popular, fetch with rising state and filter by date
        const days = type === 'popularWeek' ? 7 : 30
        const since = new Date()
        since.setDate(since.getDate() - days)
        response = await foremAPI.getArticles({
          page: pageNum,
          per_page: 12,
          state: 'rising',
          top: 100, // Get more to filter
        })
        if (response.data) {
          // Filter by date and sort by reactions
          const filtered = response.data
            .filter(article => new Date(article.published_at) > since)
            .sort((a, b) => b.public_reactions_count - a.public_reactions_count)
            .slice(0, 12)
          response.data = filtered
        }
      }

      if (response.error) {
        setError(response.error)
      } else if (response.data) {
        if (append) {
          setArticles(prev => [...prev, ...response.data!])
        } else {
          setArticles(response.data)
        }
        setHasMore(response.data.length === 12)
      }
    } catch (err) {
      setError('Failed to fetch articles')
    }
  }

  useEffect(() => {
    setLoading(true)
    setPage(1)
    setArticles([])
    setError(null)
    fetchArticles(1).finally(() => setLoading(false))
  }, [type])

  const loadMore = async () => {
    setLoadingMore(true)
    const nextPage = page + 1
    await fetchArticles(nextPage, true)
    setPage(nextPage)
    setLoadingMore(false)
  }

  const handleSave = (id: number) => {
    setSavedArticles(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      alert('Link copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  const ArticleSkeleton = () => (
    <article className="border rounded-lg overflow-hidden shadow-sm">
      <div className="relative h-48 bg-muted animate-pulse" />
      <div className="p-4">
        <div className="h-6 bg-muted rounded mb-2 animate-pulse" />
        <div className="h-4 bg-muted rounded mb-1 animate-pulse" />
        <div className="h-4 bg-muted rounded mb-3 animate-pulse" />
        <div className="flex items-center justify-between text-xs">
          <div className="h-3 bg-muted rounded w-16 animate-pulse" />
          <div className="h-3 bg-muted rounded w-12 animate-pulse" />
        </div>
        <div className="flex gap-1 mt-2">
          <div className="h-5 bg-muted rounded w-12 animate-pulse" />
          <div className="h-5 bg-muted rounded w-10 animate-pulse" />
        </div>
      </div>
    </article>
  )

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <ArticleSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return <div className="text-center text-red-500">Error: {error}</div>
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map(article => (
          <Link href={`/article/${article.id}`} key={article.id}>
            <BackgroundGradient
              containerClassName="card-container flex flex-col h-full shadow-sm transition-all duration-300 cursor-pointer hover:scale-105 hover:-translate-y-2 rounded-3xl"
              className="flex flex-col h-full p-4 bg-card rounded-3xl"
            >
              {article.cover_image ? (
                <div className="relative h-48 rounded-t-lg overflow-hidden">
                  <Image
                    src={article.cover_image}
                    alt={article.title}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="relative h-48 bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center rounded-t-lg">
                  <span className="text-6xl font-bold text-primary">
                    {article.title.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="flex flex-col flex-grow">
                <h3 className="font-semibold text-lg mb-2 line-clamp-3 hover:text-primary">
                  {article.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-3 line-clamp-4 flex-grow">
                  {article.description}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                  <div className="flex items-center gap-2">
                    <Image
                      src={article.user.profile_image}
                      alt={article.user.name}
                      width={20}
                      height={20}
                      className="rounded-full"
                    />
                    <span>{article.user.name}</span>
                  </div>
                  <span>{article.readable_publish_date}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                  <span>{article.reading_time_minutes} min read</span>
                  <span>❤️ {article.public_reactions_count}</span>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {article.tag_list.slice(0, 3).map(tag => (
                    <span
                      key={tag}
                      className="bg-muted text-muted-foreground px-2 py-1 rounded text-xs cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2 mt-auto">
                  <Button
                    onClick={e => {
                      e.preventDefault()
                      handleSave(article.id)
                    }}
                    variant="outline"
                    size="sm"
                    className="cursor-pointer flex-1"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${
                        savedArticles.has(article.id) ? 'fill-current' : ''
                      }`}
                    />
                  </Button>
                  <Button
                    onClick={e => {
                      e.preventDefault()
                      handleCopy(article.url)
                    }}
                    variant="outline"
                    size="sm"
                    className="cursor-pointer flex-1"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </BackgroundGradient>
          </Link>
        ))}
      </div>
      {hasMore && (
        <div className="text-center mt-8">
          <Button
            onClick={loadMore}
            disabled={loadingMore}
            className="cursor-pointer"
          >
            {loadingMore ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}
    </>
  )
}

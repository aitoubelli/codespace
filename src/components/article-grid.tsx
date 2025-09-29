'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { foremAPI } from '@/lib/forem-api'
import type { ArticleIndex } from '@/types/forem-api'

export function ArticleGrid() {
  const [articles, setArticles] = useState<ArticleIndex[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await foremAPI.getLatestArticles(1, 12)
        if (response.error) {
          setError(response.error)
        } else if (response.data) {
          setArticles(response.data)
        }
      } catch (err) {
        setError('Failed to fetch articles')
      } finally {
        setLoading(false)
      }
    }

    fetchArticles()
  }, [])

  if (loading) {
    return <div className="text-center">Loading articles...</div>
  }

  if (error) {
    return <div className="text-center text-red-500">Error: {error}</div>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {articles.map(article => (
        <article
          key={article.id}
          className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        >
          {article.cover_image ? (
            <div className="relative h-48">
              <Image
                src={article.cover_image}
                alt={article.title}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="relative h-48 bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
              <span className="text-6xl font-bold text-primary">
                {article.title.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div className="p-4">
            <h3 className="font-semibold text-lg mb-2 line-clamp-2">
              <Link
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                {article.title}
              </Link>
            </h3>
            <p className="text-muted-foreground text-sm mb-3 line-clamp-3">
              {article.description}
            </p>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{article.user.name}</span>
              <span>{article.readable_publish_date}</span>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {article.tag_list.slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className="bg-muted text-muted-foreground px-2 py-1 rounded text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

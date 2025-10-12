'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Bookmark, Copy, Heart, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { ArticleIndex } from '@/types/forem-api'

interface ArticleListItemProps {
  article: ArticleIndex
}

export function ArticleListItem({ article }: ArticleListItemProps) {
  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  return (
    <Link href={`/article/${article.id}`} className="block">
      <article className="flex gap-6 p-6 border rounded-lg bg-card transition-all duration-300 cursor-pointer hover:scale-[1.02] hover:-translate-y-1">
      {/* Thumbnail */}
      <div className="flex-shrink-0">
        {article.cover_image ? (
          <div className="relative w-32 h-24 rounded-lg overflow-hidden">
            <Image
              src={article.cover_image}
              alt={article.title}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-32 h-24 bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center rounded-lg">
            <span className="text-2xl font-bold text-primary">
              {article.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-grow min-w-0">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-grow min-w-0">
            <h3 className="font-semibold text-xl mb-2 line-clamp-2 hover:text-primary">
              {article.title}
            </h3>
            <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
              {article.description}
            </p>

            {/* Meta information */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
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
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{article.reading_time_minutes} min read</span>
              </div>
              <div className="flex items-center gap-1">
                <Heart className="h-3 w-3" />
                <span>{article.public_reactions_count}</span>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              {article.tag_list.slice(0, 4).map(tag => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-xs text-white cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 flex-shrink-0">
            <Button
              onClick={e => e.stopPropagation()}
              variant="outline"
              size="sm"
              className="cursor-pointer"
            >
              <Bookmark className="h-4 w-4" />
            </Button>
            <Button
              onClick={e => {
                e.stopPropagation()
                handleCopy(article.url)
              }}
              variant="outline"
              size="sm"
              className="cursor-pointer"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </article>
    </Link>
  )
}

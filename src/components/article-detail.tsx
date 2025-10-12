'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  Calendar,
  Clock,
  Heart,
  MessageCircle,
  Share2,
  ExternalLink,
  Twitter,
  Facebook,
  Linkedin,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
// import { Separator } from '@/components/ui/separator'
import { Separator } from './ui/separator'
import { ScrollProgress } from './scroll-progress'
import { ArticleCard } from '@/components/article-card'
import { foremAPI } from '@/lib/forem-api'
import type { Article, ArticleIndex, Comment } from '@/types/forem-api'

interface ArticleDetailProps {
  article: Article
}

export function ArticleDetail({ article }: ArticleDetailProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [relatedArticles, setRelatedArticles] = useState<ArticleIndex[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAdditionalData = async () => {
      try {
        // Fetch comments
        const commentsResponse = await foremAPI.getComments({
          a_id: article.id.toString(),
        })
        if (commentsResponse.data) {
          setComments(commentsResponse.data)
        }

        // Fetch related articles (latest articles)
        const relatedResponse = await foremAPI.getLatestArticles(1, 6)
        if (relatedResponse.data) {
          // Filter out the current article
          setRelatedArticles(
            relatedResponse.data.filter(a => a.id !== article.id).slice(0, 3)
          )
        }
      } catch (error) {
        console.error('Error fetching additional data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAdditionalData()
  }, [article.id])

  const handleShare = (platform: string) => {
    const url = window.location.href
    const text = `Check out this article: ${article.title}`

    let shareUrl = ''
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          text
        )}&url=${encodeURIComponent(url)}`
        break
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          url
        )}`
        break
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          url
        )}`
        break
      default:
        navigator.clipboard.writeText(url)
        return
    }

    window.open(shareUrl, '_blank', 'width=600,height=400')
  }

  return (
    <div className="min-h-screen bg-background">
      <ScrollProgress />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Articles
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Article Header */}
        <article className="mb-12">
          {/* Cover Image */}
          {article.cover_image && (
            <div className="relative h-64 md:h-96 rounded-lg overflow-hidden mb-8">
              <Image
                src={article.cover_image}
                alt={article.title}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
            {article.title}
          </h1>

          {/* Meta Information */}
          <div className="flex flex-wrap items-center gap-4 mb-6 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Image
                src={article.user.profile_image}
                alt={article.user.name}
                width={40}
                height={40}
                className="rounded-full"
              />
              <div>
                <p className="font-medium text-foreground">
                  {article.user.name}
                </p>
                <p className="text-sm">@{article.user.username}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span className="text-sm">{article.readable_publish_date}</span>
            </div>

            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span className="text-sm">
                {article.reading_time_minutes} min read
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              <span className="text-sm">{article.public_reactions_count}</span>
            </div>

            <div className="flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              <span className="text-sm">{article.comments_count}</span>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-8">
            {article.tag_list
              .split(',')
              .map(tag => tag.trim())
              .filter(Boolean)
              .map(tag => (
                <Badge key={tag} variant="secondary" className="text-white">
                  #{tag}
                </Badge>
              ))}
          </div>

          {/* Article Content */}
          <div
            className="prose prose-lg max-w-none mb-12"
            dangerouslySetInnerHTML={{ __html: article.body_html }}
          />

          {/* Social Sharing */}
          <div className="flex items-center gap-4 mb-8">
            <span className="text-sm font-medium">Share this article:</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleShare('twitter')}
            >
              <Twitter className="h-4 w-4 mr-2" />
              Twitter
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleShare('facebook')}
            >
              <Facebook className="h-4 w-4 mr-2" />
              Facebook
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleShare('linkedin')}
            >
              <Linkedin className="h-4 w-4 mr-2" />
              LinkedIn
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleShare('copy')}
            >
              <Share2 className="h-4 w-4 mr-2" />
              Copy Link
            </Button>
          </div>

          {/* Link to Original Article */}
          <div className="bg-muted/50 rounded-lg p-4 mb-8">
            <p className="text-sm text-muted-foreground mb-2">
              This article was originally published on DEV.to
            </p>
            <a href={article.url} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="inline-flex items-center">
                Read on DEV.to
                <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </article>

        <Separator className="my-12" />

        {/* Comments Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <MessageCircle className="h-6 w-6" />
            Comments ({article.comments_count})
          </h2>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-muted rounded-full"></div>
                    <div className="h-4 bg-muted rounded w-24"></div>
                  </div>
                  <div className="h-16 bg-muted rounded"></div>
                </div>
              ))}
            </div>
          ) : comments.length > 0 ? (
            <div className="space-y-6">
              {comments.map(comment => (
                <div key={comment.id_code} className="border rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Image
                      src={comment.user.profile_image}
                      alt={comment.user.name}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                    <div>
                      <p className="font-medium">{comment.user.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: comment.body_html }}
                  />
                  {comment.children && comment.children.length > 0 && (
                    <div className="ml-8 mt-4 space-y-3">
                      {comment.children.map(child => (
                        <div
                          key={child.id_code}
                          className="border-l-2 border-muted pl-4"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <Image
                              src={child.user.profile_image}
                              alt={child.user.name}
                              width={24}
                              height={24}
                              className="rounded-full"
                            />
                            <div>
                              <p className="font-medium text-sm">
                                {child.user.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(
                                  child.created_at
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div
                            className="prose prose-xs max-w-none"
                            dangerouslySetInnerHTML={{
                              __html: child.body_html,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No comments yet.</p>
          )}
        </section>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map(relatedArticle => (
                <ArticleCard key={relatedArticle.id} article={relatedArticle} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Bookmark, Copy, Heart, Share, Twitter, Facebook, Linkedin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BackgroundGradient } from '@/components/ui/background-gradient'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { ArticleIndex } from '@/types/forem-api'

interface ArticleCardProps {
  article: ArticleIndex
}

export function ArticleCard({ article }: ArticleCardProps) {
  const [copied, setCopied] = React.useState(false)
  const [showSocialShare, setShowSocialShare] = React.useState(false)
  const [isBookmarked, setIsBookmarked] = React.useState(false)

  const handleCopy = async (url: string) => {
    try {
      const fullUrl = `${window.location.origin}${url}`
      await navigator.clipboard.writeText(fullUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  const handleShare = async () => {
    setShowSocialShare(!showSocialShare)
  }

  const handleSocialShare = (platform: string) => {
    const url = article.url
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
    <TooltipProvider>
      <Link href={`/article/${article.id}`} className="block">
        <BackgroundGradient
          containerClassName="card-container flex flex-col h-full shadow-sm transition-all duration-300 cursor-pointer hover:scale-105 hover:-translate-y-2 rounded-3xl relative"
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
            <div className="flex items-center gap-1">
              <Heart className="h-3 w-3" />
              <span>{article.public_reactions_count}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1 mb-3">
            {article.tag_list.slice(0, 3).map(tag => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs text-white cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                #{tag}
              </Badge>
            ))}
          </div>
          <div className="flex gap-2 mt-auto">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={e => {
                    e.stopPropagation()
                    e.preventDefault()
                    setIsBookmarked(!isBookmarked)
                  }}
                  variant="outline"
                  size="sm"
                  className="cursor-pointer flex-1"
                >
                  <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Bookmark</p>
              </TooltipContent>
            </Tooltip>
            <div className="relative flex-1">
              {showSocialShare ? (
                <Button
                  onClick={e => {
                    e.stopPropagation()
                    e.preventDefault()
                    handleShare()
                  }}
                  variant="outline"
                  size="sm"
                  className="cursor-pointer w-full"
                >
                  <Share className="h-4 w-4" />
                </Button>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={e => {
                        e.stopPropagation()
                        e.preventDefault()
                        handleShare()
                      }}
                      variant="outline"
                      size="sm"
                      className="cursor-pointer w-full"
                    >
                      <Share className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Share article</p>
                  </TooltipContent>
                </Tooltip>
              )}
              {showSocialShare && (
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 bg-background border rounded-lg p-1 shadow-lg z-10 flex gap-1">
                  <Button
                    onClick={e => {
                      e.stopPropagation()
                      e.preventDefault()
                      handleSocialShare('twitter')
                    }}
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                  >
                    <Twitter className="h-3 w-3" />
                  </Button>
                  <Button
                    onClick={e => {
                      e.stopPropagation()
                      e.preventDefault()
                      handleSocialShare('facebook')
                    }}
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                  >
                    <Facebook className="h-3 w-3" />
                  </Button>
                  <Button
                    onClick={e => {
                      e.stopPropagation()
                      e.preventDefault()
                      handleSocialShare('linkedin')
                    }}
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                  >
                    <Linkedin className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={e => {
                    e.stopPropagation()
                    e.preventDefault()
                    handleCopy(`/article/${article.id}`)
                  }}
                  variant={copied ? "default" : "outline"}
                  size="sm"
                  className={`cursor-pointer flex-1 transition-colors duration-300 ${
                    copied ? 'bg-green-600 hover:bg-green-700 text-white' : ''
                  }`}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{copied ? 'Copied!' : 'Copy link'}</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </BackgroundGradient>
    </Link>
    </TooltipProvider>
  )
}

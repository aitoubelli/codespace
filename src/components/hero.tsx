'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { foremAPI } from '@/lib/forem-api'
import type { ArticleIndex } from '@/types/forem-api'

export function Hero() {
  const [articles, setArticles] = useState<ArticleIndex[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const fetchPopularArticles = async () => {
      try {
        const response = await foremAPI.getArticles({ top: 30, per_page: 10 })
        if (response.error) {
          setError(response.error)
        } else if (response.data) {
          setArticles(response.data)
        }
      } catch (err) {
        setError('Failed to fetch popular articles')
      } finally {
        setLoading(false)
      }
    }

    fetchPopularArticles()
  }, [])

  useEffect(() => {
    if (articles.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex(prevIndex =>
          prevIndex === articles.length - 1 ? 0 : prevIndex + 1
        )
      }, 5000) // Auto-advance every 5 seconds

      return () => clearInterval(interval)
    }
  }, [articles.length])

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  const goToPrev = () => {
    setCurrentIndex(currentIndex === 0 ? articles.length - 1 : currentIndex - 1)
  }

  const goToNext = () => {
    setCurrentIndex(currentIndex === articles.length - 1 ? 0 : currentIndex + 1)
  }

  if (loading) {
    return (
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="animate-pulse">
            <div className="h-8 bg-white/20 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-4 bg-white/20 rounded w-1/2 mx-auto"></div>
          </div>
        </div>
      </section>
    )
  }

  if (error || articles.length === 0) {
    return (
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Welcome to Modern Blog
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
            Discover amazing articles from developers around the world. Stay
            updated with the latest trends in technology and programming.
          </p>
          <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            Explore Articles
          </button>
        </div>
      </section>
    )
  }

  const currentArticle = articles[currentIndex]

  return (
    <section className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20 overflow-hidden">
      {/* Background Image */}
      {currentArticle.cover_image && (
        <div className="absolute inset-0 transition-opacity duration-1000 ease-in-out">
          <Image
            src={currentArticle.cover_image}
            alt={currentArticle.title}
            fill
            className="object-cover opacity-20 transition-opacity duration-1000"
          />
        </div>
      )}

      <div className="relative container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Article Content */}
          <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-wrap gap-2 justify-center mb-4 animate-in fade-in slide-in-from-top-2 duration-500 delay-100">
              {currentArticle.tag_list.slice(0, 3).map((tag, tagIndex) => (
                <span
                  key={tag}
                  className="bg-white/20 text-white px-3 py-1 rounded-full text-sm animate-in fade-in zoom-in-95 duration-300 hover:bg-white/30 transition-all hover:scale-105 cursor-pointer"
                  style={{ animationDelay: `${200 + tagIndex * 100}ms` }}
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-4 line-clamp-2 animate-in fade-in slide-in-from-left-4 duration-500 delay-200 hover:scale-105 transition-transform">
              <Link
                href={currentArticle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-200 transition-colors duration-300"
              >
                {currentArticle.title}
              </Link>
            </h1>
            <p className="text-lg md:text-xl mb-6 max-w-2xl mx-auto line-clamp-3 animate-in fade-in slide-in-from-right-4 duration-500 delay-300">
              {currentArticle.description}
            </p>
            <div className="flex items-center justify-center gap-4 text-sm animate-in fade-in slide-in-from-bottom-2 duration-500 delay-400">
              <span className="animate-pulse">
                By {currentArticle.user.name}
              </span>
              <span className="animate-pulse delay-100">•</span>
              <span className="animate-pulse delay-200">
                {currentArticle.readable_publish_date}
              </span>
              <span className="animate-pulse delay-300">•</span>
              <span className="animate-pulse delay-400">
                {currentArticle.reading_time_minutes} min read
              </span>
            </div>
          </div>

          {/* Carousel Controls */}
          <div className="flex items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-500">
            <button
              onClick={goToPrev}
              className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition-all duration-300 hover:scale-110 hover:rotate-12 active:scale-95"
              aria-label="Previous article"
            >
              <svg
                className="w-6 h-6 transition-transform duration-200 hover:-translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            {/* Dots */}
            <div className="flex gap-2">
              {articles.slice(0, 5).map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 ${
                    index === currentIndex
                      ? 'bg-white scale-110 shadow-lg'
                      : 'bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`Go to article ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={goToNext}
              className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition-all duration-300 hover:scale-110 hover:-rotate-12 active:scale-95"
              aria-label="Next article"
            >
              <svg
                className="w-6 h-6 transition-transform duration-200 hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import { useEffect, useState, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import {
  Navigation,
  Pagination,
  Keyboard,
  EffectCoverflow,
  Autoplay,
  HashNavigation,
} from 'swiper/modules'
import { ChevronLeft, ChevronRight, Clock, User, Calendar } from 'lucide-react'
import { foremAPI } from '@/lib/forem-api'
import type { ArticleIndex } from '@/types/forem-api'

// Import Swiper styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-coverflow'

export function Hero() {
  const [articles, setArticles] = useState<ArticleIndex[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const swiperRef = useRef<any>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)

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

  return (
    <section className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16 overflow-hidden">
      <div className="relative container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Custom Navigation Buttons */}
          <button
            className="swiper-button-prev-custom absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 hover:bg-white/30 rounded-full p-3 transition-all duration-300 hover:scale-110 backdrop-blur-sm shadow-lg"
            aria-label="Previous article"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            className="swiper-button-next-custom absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 hover:bg-white/30 rounded-full p-3 transition-all duration-300 hover:scale-110 backdrop-blur-sm shadow-lg"
            aria-label="Next article"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <Swiper
            ref={swiperRef}
            modules={[
              Navigation,
              Pagination,
              Keyboard,
              EffectCoverflow,
              Autoplay,
              HashNavigation,
            ]}
            effect="coverflow"
            coverflowEffect={{
              rotate: 50,
              stretch: 0,
              depth: 100,
              modifier: 1,
              slideShadows: true,
            }}
            centeredSlides={true}
            slidesPerView={1.2}
            spaceBetween={30}
            navigation={{
              prevEl: '.swiper-button-prev-custom',
              nextEl: '.swiper-button-next-custom',
            }}
            pagination={{
              el: '.swiper-pagination-custom',
              clickable: true,
              dynamicBullets: true,
            }}
            keyboard={{
              enabled: true,
            }}
            autoplay={{
              delay: 5000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            hashNavigation={{
              watchState: true,
            }}
            autoHeight={true}
            resistance={true}
            resistanceRatio={0.85}
            breakpoints={{
              640: {
                slidesPerView: 1.5,
                spaceBetween: 40,
              },
              1024: {
                slidesPerView: 2,
                spaceBetween: 50,
              },
            }}
            onProgress={(swiper, progress) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${progress})`
              }
            }}
            className="pb-8"
          >
            {articles.map((article, index) => (
              <SwiperSlide key={article.id} data-hash={`slide-${index}`}>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-2xl border border-white/20 hover:bg-white/15 transition-all duration-500 transform hover:shadow-2xl hover:-translate-y-2">
                  {/* Cover Image with Parallax */}
                  <div className="relative h-32 mb-4 rounded-xl overflow-hidden shadow-lg">
                    {article.cover_image ? (
                      <>
                        <Image
                          src={article.cover_image}
                          alt={article.title}
                          fill
                          className="object-cover transition-transform duration-700 hover:scale-110"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      </>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <span className="text-6xl font-bold text-white/90">
                          {article.title.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {article.tag_list.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium hover:bg-white/30 transition-colors cursor-pointer"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Title */}
                  <h2 className="text-2xl md:text-3xl font-bold mb-4 line-clamp-2 hover:text-blue-200 transition-colors font-headline">
                    <Link
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-200 transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h2>

                  {/* Description */}
                  <p className="text-white/90 mb-6 line-clamp-3 leading-relaxed font-body">
                    {article.description}
                  </p>

                  {/* Author and Meta Info */}
                  <div className="flex items-center justify-between text-sm text-white/80 mb-6">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{article.user.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{article.readable_publish_date}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{article.reading_time_minutes} min</span>
                    </div>
                  </div>

                  {/* Read More CTA */}
                  <Link
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 hover:scale-105 shadow-lg"
                  >
                    Read More
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Custom Pagination */}
          <div className="swiper-pagination-custom flex justify-center mt-4 gap-2"></div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="bg-white/20 rounded-full h-2 overflow-hidden">
              <div
                ref={progressBarRef}
                className="bg-white h-full rounded-full transition-all duration-500 ease-out origin-left"
                style={{ transform: 'scaleX(0)' }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

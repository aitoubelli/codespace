'use client'

import { useState, useEffect } from 'react'
import { Moon, Sun, Menu, X, Search, Bookmark, Shuffle } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SearchBar } from './search-bar'
import { foremAPI } from '@/lib/forem-api'

export function Header() {
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [readingListCount, setReadingListCount] = useState(0)
  const [mounted, setMounted] = useState(false)

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  const handleRandomArticle = async () => {
    try {
      const response = await foremAPI.getLatestArticles(1, 100)
      if (response.data && response.data.length > 0) {
        const randomIndex = Math.floor(Math.random() * response.data.length)
        const randomArticle = response.data[randomIndex]
        router.push(`/article/${randomArticle.id}`)
      }
    } catch (error) {
      console.error('Failed to fetch random article:', error)
    }
  }

  // Handle scroll for transparent header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Load reading list count from localStorage
  useEffect(() => {
    const readingList = localStorage.getItem('readingList')
    if (readingList) {
      const list = JSON.parse(readingList)
      setReadingListCount(list.length)
    }
  }, [])

  // Handle hydration
  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <TooltipProvider>
      <header
        className={`border-b backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-background/95 shadow-sm'
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          {/* Logo/Brand */}
          <Link
            href="/"
            className="text-2xl font-bold hover:text-primary transition-colors"
          >
            Code Space
          </Link>

          {/* Search Bar - Center */}
          <div className="hidden md:block flex-1 max-w-md">
            <SearchBar />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              href="/"
              className="text-foreground hover:text-primary transition-colors"
            >
              Home
            </Link>
            <Link
              href="/articles"
              className="text-foreground hover:text-primary transition-colors"
            >
              Articles
            </Link>
            <Link
              href="/tutorials"
              className="text-foreground hover:text-primary transition-colors"
            >
              Tutorials
            </Link>
            <Link
              href="/podcasts"
              className="text-foreground hover:text-primary transition-colors"
            >
              Podcasts
            </Link>
            <Link
              href="/tags"
              className="text-foreground hover:text-primary transition-colors"
            >
              Tags
            </Link>

            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/bookmarks"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  <Bookmark className="h-5 w-5" />
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>Bookmarks</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleRandomArticle}
                  className="cursor-pointer"
                >
                  <Shuffle className="h-5 w-5" />
                  <span className="sr-only">Random article</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Random article</p>
              </TooltipContent>
            </Tooltip>

            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="cursor-pointer"
              >
                {theme === 'light' ? (
                  <Sun className="h-[1.2rem] w-[1.2rem] transition-all" />
                ) : (
                  <Moon className="h-[1.2rem] w-[1.2rem] transition-all" />
                )}
                <span className="sr-only">Toggle theme</span>
              </Button>
            )}
          </nav>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center space-x-2">
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="cursor-pointer"
            >
              {theme === 'light' ? (
                <Sun className="h-[1.2rem] w-[1.2rem] transition-all" />
              ) : (
                <Moon className="h-[1.2rem] w-[1.2rem] transition-all" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-4">
        <SearchBar />
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <nav className="container mx-auto px-4 py-4 flex flex-col space-y-4">
            <Link
              href="/"
              className="text-foreground hover:text-primary transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/articles"
              className="text-foreground hover:text-primary transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Articles
            </Link>
            <Link
              href="/tutorials"
              className="text-foreground hover:text-primary transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Tutorials
            </Link>
            <Link
              href="/podcasts"
              className="text-foreground hover:text-primary transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Podcasts
            </Link>
            <Link
              href="/tags"
              className="text-foreground hover:text-primary transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              Tags
            </Link>
            <Link
              href="/bookmarks"
              className="text-foreground hover:text-primary transition-colors flex items-center"
              onClick={() => setIsMenuOpen(false)}
            >
              <Bookmark className="h-5 w-5 mr-2" />
              Bookmarks
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                handleRandomArticle()
                setIsMenuOpen(false)
              }}
              className="flex items-center justify-start cursor-pointer"
            >
              <Shuffle className="h-5 w-5 mr-2" />
              Random Article
            </Button>
          </nav>
        </div>
      )}
      </header>
    </TooltipProvider>
  )
}

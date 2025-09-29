'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, Filter, Clock, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { foremAPI } from '@/lib/forem-api'
import type { ArticleIndex, Comment, User, Tag } from '@/types/forem-api'

interface SearchResult {
  type: 'article' | 'comment' | 'user'
  data: ArticleIndex | Comment | User
}

interface SearchHistory {
  query: string
  timestamp: number
}

export function SearchBar() {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([])
  const [filters, setFilters] = useState({
    contentType: ['articles'] as string[],
    tag: '',
    dateRange: '',
    readingTime: '',
  })
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Load search history from localStorage
  useEffect(() => {
    const history = localStorage.getItem('searchHistory')
    if (history) {
      setSearchHistory(JSON.parse(history))
    }
  }, [])

  // Save search history to localStorage
  const saveSearchHistory = (newHistory: SearchHistory[]) => {
    localStorage.setItem('searchHistory', JSON.stringify(newHistory))
    setSearchHistory(newHistory)
  }

  // Keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    const searchResults: SearchResult[] = []

    try {
      // Search articles
      if (filters.contentType.includes('articles')) {
        const articlesResponse = await foremAPI.getArticles({
          tag: filters.tag || undefined,
          per_page: 5,
        })
        if (articlesResponse.data) {
          const filteredArticles = articlesResponse.data.filter(
            article =>
              article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              article.description
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
              article.tag_list.some(tag =>
                tag.toLowerCase().includes(searchQuery.toLowerCase())
              )
          )
          searchResults.push(
            ...filteredArticles.map(article => ({
              type: 'article' as const,
              data: article,
            }))
          )
        }
      }

      // Search comments (simplified - would need better API support)
      if (filters.contentType.includes('comments')) {
        // Note: Forem API doesn't have direct search for comments, this is placeholder
        // In real implementation, might need to search articles and get their comments
      }

      // Search users (simplified)
      if (filters.contentType.includes('users')) {
        // Note: Forem API doesn't have direct user search, this is placeholder
      }

      // Apply additional filters
      let filteredResults = searchResults

      if (filters.dateRange) {
        const now = new Date()
        const days = parseInt(filters.dateRange)
        const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
        filteredResults = filteredResults.filter(result => {
          if (result.type === 'article') {
            return new Date((result.data as ArticleIndex).published_at) > cutoff
          }
          return true
        })
      }

      if (filters.readingTime) {
        const maxTime = parseInt(filters.readingTime)
        filteredResults = filteredResults.filter(
          result =>
            result.type === 'article' &&
            (result.data as ArticleIndex).reading_time_minutes <= maxTime
        )
      }

      setResults(filteredResults.slice(0, 10)) // Limit to 10 results
    } catch (error) {
      console.error('Search error:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (value: string) => {
    setQuery(value)
    setIsOpen(true)
    performSearch(value)
  }

  const handleSearch = () => {
    if (query.trim()) {
      const newHistory = [
        { query: query.trim(), timestamp: Date.now() },
        ...searchHistory.filter(h => h.query !== query.trim()),
      ].slice(0, 10) // Keep last 10 searches
      saveSearchHistory(newHistory)
    }
    setIsOpen(false)
  }

  const handleHistorySelect = (historyQuery: string) => {
    setQuery(historyQuery)
    setIsOpen(false)
    performSearch(historyQuery)
  }

  const clearHistory = () => {
    saveSearchHistory([])
  }

  const toggleContentType = (type: string) => {
    setFilters(prev => ({
      ...prev,
      contentType: prev.contentType.includes(type)
        ? prev.contentType.filter(t => t !== type)
        : [...prev.contentType, type],
    }))
  }

  return (
    <div className="relative flex-1 max-w-md mx-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search articles, comments, users... (Press /)"
          value={query}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleInputChange(e.target.value)
          }
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
              handleSearch()
            } else if (e.key === 'Escape') {
              setIsOpen(false)
            }
          }}
          className="pl-10 pr-10"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8"
            >
              <Filter className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>Content Type</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => toggleContentType('articles')}>
              <Checkbox checked={filters.contentType.includes('articles')} />
              <span className="ml-2">Articles</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toggleContentType('comments')}>
              <Checkbox checked={filters.contentType.includes('comments')} />
              <span className="ml-2">Comments</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toggleContentType('users')}>
              <Checkbox checked={filters.contentType.includes('users')} />
              <span className="ml-2">Users</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Filters</DropdownMenuLabel>
            <div className="px-2 py-1">
              <label className="text-sm">Tag:</label>
              <Input
                placeholder="e.g., javascript"
                value={filters.tag}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFilters(prev => ({ ...prev, tag: e.target.value }))
                }
                className="mt-1"
              />
            </div>
            <div className="px-2 py-1">
              <label className="text-sm">Date Range:</label>
              <Select
                value={filters.dateRange}
                onValueChange={(value: string) =>
                  setFilters(prev => ({ ...prev, dateRange: value }))
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Any time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any time</SelectItem>
                  <SelectItem value="1">Last 24 hours</SelectItem>
                  <SelectItem value="7">Last week</SelectItem>
                  <SelectItem value="30">Last month</SelectItem>
                  <SelectItem value="365">Last year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="px-2 py-1">
              <label className="text-sm">Max Reading Time:</label>
              <Select
                value={filters.readingTime}
                onValueChange={(value: string) =>
                  setFilters(prev => ({ ...prev, readingTime: value }))
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Any length" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any length</SelectItem>
                  <SelectItem value="5">5 min</SelectItem>
                  <SelectItem value="10">10 min</SelectItem>
                  <SelectItem value="15">15 min</SelectItem>
                  <SelectItem value="30">30 min</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-lg z-50 max-h-96 overflow-y-auto"
        >
          {loading && (
            <div className="p-4 text-center text-muted-foreground">
              Searching...
            </div>
          )}

          {!loading && query && results.length > 0 && (
            <div>
              {results.map((result, index) => (
                <div
                  key={index}
                  className="p-3 hover:bg-muted cursor-pointer border-b last:border-b-0"
                >
                  {result.type === 'article' && (
                    <div>
                      <div className="font-medium">
                        {(result.data as ArticleIndex).title}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {(result.data as ArticleIndex).description}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary">{result.type}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {(result.data as ArticleIndex).reading_time_minutes}{' '}
                          min read
                        </span>
                      </div>
                    </div>
                  )}
                  {/* Add similar rendering for comments and users */}
                </div>
              ))}
            </div>
          )}

          {!loading && !query && searchHistory.length > 0 && (
            <div>
              <div className="flex items-center justify-between p-3 border-b">
                <span className="text-sm font-medium">Recent Searches</span>
                <Button variant="ghost" size="sm" onClick={clearHistory}>
                  Clear
                </Button>
              </div>
              {searchHistory.map((item, index) => (
                <div
                  key={index}
                  className="p-3 hover:bg-muted cursor-pointer border-b last:border-b-0 flex items-center gap-2"
                  onClick={() => handleHistorySelect(item.query)}
                >
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{item.query}</span>
                </div>
              ))}
            </div>
          )}

          {!loading && query && results.length === 0 && (
            <div className="p-4 text-center text-muted-foreground">
              No results found
            </div>
          )}
        </div>
      )}
    </div>
  )
}

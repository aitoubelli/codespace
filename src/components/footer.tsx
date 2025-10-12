'use client'

import { Button } from '@/components/ui/button'
import { ChevronUp } from 'lucide-react'
import Link from 'next/link'

const quickCategories = [
  {
    title: 'Languages',
    items: ['JavaScript', 'Python', 'React', 'Node.js'],
  },
  {
    title: 'Concepts',
    items: ['Web Development', 'DevOps', 'AI/ML', 'Career'],
  },
  {
    title: 'Technologies',
    items: ['Docker', 'Kubernetes', 'AWS', 'Databases'],
  },
]

const blogResources = [
  'Podcasts',
  'Tutorials',
]





export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const currentYear = new Date().getFullYear()
  const blogName = process.env.NEXT_PUBLIC_APP_NAME || 'Modern Blog'

  return (
    <footer className="bg-gradient-to-b from-slate-900 to-black text-white">
      {/* Horizontal divider */}
      <div className="border-t border-slate-700"></div>

      {/* Main footer content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1: Quick Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white">
              Explore Topics
            </h3>
            <div className="space-y-4">
              {quickCategories.map(category => (
                <div key={category.title}>
                  <h4 className="text-sm font-medium text-slate-300 mb-2 uppercase tracking-wide">
                    {category.title}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {category.items.map(item => (
                      <Link
                        key={item}
                        href={`/articles?tag=${item
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                        className="text-slate-400 hover:text-white transition-colors duration-200 text-sm bg-slate-800 px-2 py-1 rounded"
                      >
                        {item}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Blog Resources */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white">Resources</h3>
            <ul className="space-y-3">
              {blogResources.map(resource => (
                <li key={resource}>
                  <Link
                    href={`/${resource.toLowerCase().replace(/\s+/g, '-')}`}
                    className="text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                  >
                    {resource}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: About Me */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white">About Me</h3>
            <div className="space-y-4">
              <p className="text-slate-400 text-sm leading-relaxed">
                Master 2 Computer Science student in Bordeaux who loves building apps and exploring the world of data and AI
              </p>
              <Link
                href="https://aitoubelli.pages.dev"
                className="text-slate-400 hover:text-white transition-colors duration-200 text-sm underline"
              >
                Check out my portfolio
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-700 bg-slate-900">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-slate-400">
              © 2025 Made with ❤️ by Salah.
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-xs text-slate-500">
                Powered by Forem API
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={scrollToTop}
                className="text-slate-400 hover:text-white hover:bg-slate-800 p-2"
                aria-label="Back to top"
              >
                <ChevronUp size={16} />
                <span className="ml-1 text-xs">Top</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

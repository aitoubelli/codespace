'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Github, Twitter, Linkedin, Rss, Mail, ChevronUp } from 'lucide-react'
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
  'Documentation',
  'Tutorials',
  'Cheat Sheets',
  'Community Forum',
  'API Status',
]

const socialLinks = [
  { name: 'GitHub', icon: Github, href: 'https://github.com' },
  { name: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
  { name: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com' },
  { name: 'Dev.to', icon: Twitter, href: 'https://dev.to' },
]

const legalLinks = [
  'Privacy Policy',
  'Terms of Service',
  'Code of Conduct',
  'Cookie Preferences',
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Quick Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white">
              Explore Topics
            </h3>
            <div className="space-y-6">
              {quickCategories.map(category => (
                <div key={category.title}>
                  <h4 className="text-sm font-medium text-slate-300 mb-3 uppercase tracking-wide">
                    {category.title}
                  </h4>
                  <ul className="space-y-2">
                    {category.items.map(item => (
                      <li key={item}>
                        <Link
                          href={`/articles?tag=${item
                            .toLowerCase()
                            .replace(/\s+/g, '-')}`}
                          className="text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                        >
                          {item}
                        </Link>
                      </li>
                    ))}
                  </ul>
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

          {/* Column 3: Connect & Follow */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white">Connect</h3>
            <div className="space-y-6">
              {/* Social Media Icons */}
              <div>
                <p className="text-sm text-slate-300 mb-3">Follow us</p>
                <div className="flex space-x-3">
                  {socialLinks.map(social => (
                    <Link
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-white transition-colors duration-200"
                      aria-label={social.name}
                    >
                      <social.icon size={20} />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Newsletter Signup */}
              <div>
                <p className="text-sm text-slate-300 mb-3">Stay updated</p>
                <div className="flex space-x-2">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-400 focus:border-slate-500"
                  />
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Subscribe
                  </Button>
                </div>
              </div>

              {/* Additional Links */}
              <div className="space-y-2">
                <Link
                  href="/rss"
                  className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                >
                  <Rss size={16} />
                  <span>RSS Feed</span>
                </Link>
                <Link
                  href="mailto:contact@blog.com"
                  className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                >
                  <Mail size={16} />
                  <span>Contact</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Column 4: Legal & Info */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white">Legal</h3>
            <ul className="space-y-3">
              {legalLinks.map(link => (
                <li key={link}>
                  <Link
                    href={`/${link.toLowerCase().replace(/\s+/g, '-')}`}
                    className="text-slate-400 hover:text-white transition-colors duration-200 text-sm"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-6 border-t border-slate-700">
              <p className="text-xs text-slate-500">
                Built with{' '}
                <Link
                  href="https://developers.forem.com/api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-white transition-colors duration-200"
                >
                  Forem API
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-700 bg-slate-900">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-slate-400">
              © {currentYear} {blogName}. All rights reserved.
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

'use client'

import { BackgroundGradient } from '@/components/ui/background-gradient'

type ViewMode = 'grid' | 'list'

interface LoadingSkeletonProps {
  viewMode: ViewMode
}

export function LoadingSkeleton({ viewMode }: LoadingSkeletonProps) {
  if (viewMode === 'list') {
    return (
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <article key={i} className="flex gap-6 p-6 border rounded-lg bg-card">
            {/* Thumbnail skeleton */}
            <div className="flex-shrink-0">
              <div className="w-32 h-24 bg-muted rounded-lg animate-pulse" />
            </div>

            {/* Content skeleton */}
            <div className="flex-grow min-w-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-grow min-w-0">
                  {/* Title skeleton */}
                  <div className="h-6 bg-muted rounded mb-2 animate-pulse" />
                  <div className="h-4 bg-muted rounded mb-1 animate-pulse w-3/4" />

                  {/* Description skeleton */}
                  <div className="space-y-2 mb-4">
                    <div className="h-3 bg-muted rounded animate-pulse" />
                    <div className="h-3 bg-muted rounded animate-pulse w-5/6" />
                    <div className="h-3 bg-muted rounded animate-pulse w-4/6" />
                  </div>

                  {/* Meta skeleton */}
                  <div className="flex items-center gap-4 text-xs mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-muted rounded-full animate-pulse" />
                      <div className="h-3 bg-muted rounded w-16 animate-pulse" />
                    </div>
                    <div className="h-3 bg-muted rounded w-12 animate-pulse" />
                    <div className="h-3 bg-muted rounded w-16 animate-pulse" />
                    <div className="h-3 bg-muted rounded w-12 animate-pulse" />
                  </div>

                  {/* Tags skeleton */}
                  <div className="flex gap-1">
                    <div className="h-5 bg-muted rounded w-12 animate-pulse" />
                    <div className="h-5 bg-muted rounded w-16 animate-pulse" />
                    <div className="h-5 bg-muted rounded w-10 animate-pulse" />
                  </div>
                </div>

                {/* Actions skeleton */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <div className="w-8 h-8 bg-muted rounded animate-pulse" />
                  <div className="w-8 h-8 bg-muted rounded animate-pulse" />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    )
  }

  // Grid view skeleton
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <BackgroundGradient
          key={i}
          containerClassName="card-container flex flex-col h-full shadow-sm rounded-3xl"
          className="flex flex-col h-full p-4 bg-card rounded-3xl"
        >
          {/* Image skeleton */}
          <div className="relative h-48 rounded-t-lg bg-muted animate-pulse mb-4" />

          {/* Content skeleton */}
          <div className="flex flex-col flex-grow">
            {/* Title skeleton */}
            <div className="h-6 bg-muted rounded mb-2 animate-pulse" />
            <div className="h-4 bg-muted rounded mb-1 animate-pulse w-3/4" />

            {/* Description skeleton */}
            <div className="space-y-2 mb-3 flex-grow">
              <div className="h-3 bg-muted rounded animate-pulse" />
              <div className="h-3 bg-muted rounded animate-pulse w-5/6" />
              <div className="h-3 bg-muted rounded animate-pulse w-4/6" />
              <div className="h-3 bg-muted rounded animate-pulse w-3/6" />
            </div>

            {/* Meta skeleton */}
            <div className="flex items-center justify-between text-xs mb-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-muted rounded-full animate-pulse" />
                <div className="h-3 bg-muted rounded w-16 animate-pulse" />
              </div>
              <div className="h-3 bg-muted rounded w-12 animate-pulse" />
            </div>

            <div className="flex items-center justify-between text-xs mb-3">
              <div className="h-3 bg-muted rounded w-16 animate-pulse" />
              <div className="h-3 bg-muted rounded w-12 animate-pulse" />
            </div>

            {/* Tags skeleton */}
            <div className="flex gap-1 mb-3">
              <div className="h-5 bg-muted rounded w-12 animate-pulse" />
              <div className="h-5 bg-muted rounded w-16 animate-pulse" />
              <div className="h-5 bg-muted rounded w-10 animate-pulse" />
            </div>

            {/* Actions skeleton */}
            <div className="flex gap-2 mt-auto">
              <div className="h-8 bg-muted rounded flex-1 animate-pulse" />
              <div className="h-8 bg-muted rounded flex-1 animate-pulse" />
            </div>
          </div>
        </BackgroundGradient>
      ))}
    </div>
  )
}

'use client'

import { Search, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
        <Search className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No articles found</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        {"We couldn't find any articles matching your search criteria. Try"}
        <br />
        adjusting your filters or search terms.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          onClick={() => window.location.reload()}
          variant="outline"
          className="cursor-pointer"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Page
        </Button>
        <Button
          onClick={() => {
            // Clear all filters - this would need to be passed as a prop or use context
            window.location.href = '/explore'
          }}
          className="cursor-pointer"
        >
          Clear Filters
        </Button>
      </div>
      <div className="mt-8 text-sm text-muted-foreground">
        <p className="mb-2">Try these suggestions:</p>
        <ul className="space-y-1">
          <li>• Check your spelling</li>
          <li>• Use fewer keywords</li>
          <li>• Try different tags</li>
          <li>• Remove some filters</li>
        </ul>
      </div>
    </div>
  )
}

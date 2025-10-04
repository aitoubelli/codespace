'use client'

import { motion } from 'framer-motion'
import { ArticleDetail } from '@/components/article-detail'
import type { Article } from '@/types/forem-api'

interface ArticlePageClientProps {
  article: Article
}

const pageVariants = {
  initial: {
    opacity: 0,
    scale: 0.95,
  },
  in: {
    opacity: 1,
    scale: 1,
  },
  out: {
    opacity: 0,
    scale: 1.05,
  },
}

const pageTransition = {
  type: 'tween' as const,
  ease: 'anticipate' as const,
  duration: 0.4,
}

export function ArticlePageClient({ article }: ArticlePageClientProps) {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <ArticleDetail article={article} />
    </motion.div>
  )
}

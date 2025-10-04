import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { ArticleDetail } from '@/components/article-detail'
import { foremAPI } from '@/lib/forem-api'

interface ArticlePageProps {
  params: {
    id: string
  }
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const response = await foremAPI.getArticleById(parseInt(params.id))

  if (response.error || !response.data) {
    return {
      title: 'Article Not Found',
    }
  }

  const article = response.data

  return {
    title: article.title,
    description: article.description,
    openGraph: {
      title: article.title,
      description: article.description,
      images: article.cover_image ? [article.cover_image] : [],
    },
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const response = await foremAPI.getArticleById(parseInt(params.id))

  if (response.error || !response.data) {
    notFound()
  }

  const article = response.data

  return <ArticleDetail article={article} />
}

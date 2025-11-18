import type {
  Article,
  ArticleIndex,
  User,
  Organization,
  Tag,
  Comment,
  ArticlesQuery,
  CommentsQuery,
  ApiResponse,
  PodcastEpisode,
} from '../types/forem-api'

const FOREM_API_URL =
  process.env.NEXT_PUBLIC_FOREM_API_URL || 'https://dev.to/api'

class ForemAPI {
  private async fetchWithErrorHandling<T>(
    url: string
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(url)

      if (!response.ok) {
        return {
          error: `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
        }
      }

      const data = await response.json()
      return {
        data,
        status: response.status,
      }
    } catch (error) {
      return {
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
        status: 0,
      }
    }
  }

  /**
   * Get published articles with optional filtering
   */
  async getArticles(
    query: ArticlesQuery = {}
  ): Promise<ApiResponse<ArticleIndex[]>> {
    const params = new URLSearchParams()

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString())
      }
    })

    const url = `${FOREM_API_URL}/articles?${params.toString()}`
    return this.fetchWithErrorHandling<ArticleIndex[]>(url)
  }

  /**
   * Get latest published articles
   */
  async getLatestArticles(
    page = 1,
    perPage = 30
  ): Promise<ApiResponse<ArticleIndex[]>> {
    const url = `${FOREM_API_URL}/articles/latest?page=${page}&per_page=${perPage}`
    return this.fetchWithErrorHandling<ArticleIndex[]>(url)
  }

  /**
   * Get a specific article by ID
   */
  async getArticleById(id: number): Promise<ApiResponse<Article>> {
    const url = `${FOREM_API_URL}/articles/${id}`
    return this.fetchWithErrorHandling<Article>(url)
  }

  /**
   * Get a specific article by username and slug
   */
  async getArticleByPath(
    username: string,
    slug: string
  ): Promise<ApiResponse<Article>> {
    const url = `${FOREM_API_URL}/articles/${username}/${slug}`
    return this.fetchWithErrorHandling<Article>(url)
  }

  /**
   * Get user's articles (requires API key)
   */
  async getUserArticles(
    username?: string,
    page = 1,
    perPage = 30
  ): Promise<ApiResponse<ArticleIndex[]>> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    })
    if (username) {
      params.append('username', username)
    }

    const url = `${FOREM_API_URL}/articles/me?${params.toString()}`
    return this.fetchWithErrorHandling<ArticleIndex[]>(url)
  }

  /**
   * Get user information
   */
  async getUser(id: string): Promise<ApiResponse<User>> {
    const url = `${FOREM_API_URL}/users/${id}`
    return this.fetchWithErrorHandling<User>(url)
  }

  /**
   * Get organization information
   */
  async getOrganization(username: string): Promise<ApiResponse<Organization>> {
    const url = `${FOREM_API_URL}/organizations/${username}`
    return this.fetchWithErrorHandling<Organization>(url)
  }

  /**
   * Get all tags
   */
  async getTags(page = 1, perPage = 10): Promise<ApiResponse<Tag[]>> {
    const url = `${FOREM_API_URL}/tags?page=${page}&per_page=${perPage}`
    return this.fetchWithErrorHandling<Tag[]>(url)
  }

  /**
   * Get comments for an article
   */
  async getComments(query: CommentsQuery): Promise<ApiResponse<Comment[]>> {
    const params = new URLSearchParams()

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString())
      }
    })

    const url = `${FOREM_API_URL}/comments?${params.toString()}`
    return this.fetchWithErrorHandling<Comment[]>(url)
  }

  /**
   * Get a specific comment by ID
   */
  async getCommentById(id: number): Promise<ApiResponse<Comment>> {
    const url = `${FOREM_API_URL}/comments/${id}`
    return this.fetchWithErrorHandling<Comment>(url)
  }

  /**
   * Get tutorial articles (videos and tutorials)
   */
  async getTutorialArticles(
    page = 1,
    perPage = 30
  ): Promise<ApiResponse<ArticleIndex[]>> {
    const url = `${FOREM_API_URL}/articles?tag=tutorial&page=${page}&per_page=${perPage}`
    return this.fetchWithErrorHandling<ArticleIndex[]>(url)
  }

  /**
   * Get podcast episodes
   */
  async getPodcastEpisodes(
    page = 1,
    perPage = 30,
    username?: string
  ): Promise<ApiResponse<PodcastEpisode[]>> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    })
    if (username) {
      params.append('username', username)
    }

    const url = `${FOREM_API_URL}/podcast_episodes?${params.toString()}`
    return this.fetchWithErrorHandling<PodcastEpisode[]>(url)
  }
}

// Export singleton instance
export const foremAPI = new ForemAPI()
export default foremAPI

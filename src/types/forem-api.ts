// TypeScript interfaces for Forem API v1
// Based on the OpenAPI specification

export interface ArticleIndex {
  type_of: string
  id: number
  title: string
  description: string
  cover_image?: string
  readable_publish_date: string
  social_image: string
  tag_list: string[]
  tags: string
  slug: string
  path: string
  url: string
  canonical_url: string
  positive_reactions_count: number
  public_reactions_count: number
  comments_count: number
  created_at: string
  edited_at?: string
  crossposted_at?: string
  published_at: string
  last_comment_at: string
  published_timestamp: string
  reading_time_minutes: number
  user: SharedUser
  flare_tag?: ArticleFlareTag
  organization?: SharedOrganization
}

export interface Article extends Omit<ArticleIndex, 'tag_list'> {
  body_html: string
  body_markdown: string
  tag_list: string
}

export interface SharedUser {
  name: string
  username: string
  twitter_username?: string
  github_username?: string
  website_url?: string
  profile_image: string
  profile_image_90: string
}

export interface SharedOrganization {
  name: string
  username: string
  slug: string
  profile_image: string
  profile_image_90: string
}

export interface ArticleFlareTag {
  name: string
  bg_color_hex?: string
  text_color_hex?: string
}

export interface User {
  type_of: string
  id: number
  username: string
  name: string
  summary?: string
  twitter_username?: string
  github_username?: string
  website_url?: string
  location?: string
  joined_at: string
  profile_image: string
}

export interface Organization {
  type_of: string
  username: string
  name: string
  summary: string
  twitter_username: string
  github_username: string
  url: string
  location?: string
  joined_at: string
  tech_stack?: string
  tag_line?: string
  story?: string
}

export interface Tag {
  id: number
  name: string
  bg_color_hex?: string
  text_color_hex?: string
}

export interface Comment {
  type_of: string
  id_code: string
  created_at: string
  body_html: string
  user: SharedUser
  children: Comment[]
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  status: number
}

// API Query parameters
export interface ArticlesQuery {
  page?: number
  per_page?: number
  tag?: string
  tags?: string
  tags_exclude?: string
  username?: string
  state?: 'fresh' | 'rising' | 'all'
  top?: number
  collection_id?: number
}

export interface CommentsQuery {
  a_id?: string
  p_id?: string
}

export interface PodcastEpisode {
  type_of: string
  id: number
  path: string
  title: string
  description: string
  image_url: string
  podcast: Podcast
  status: string
  published_at: string
  created_at: string
  updated_at: string
}

export interface Podcast {
  title: string
  slug: string
  image_url: string
}

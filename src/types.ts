export interface GitHubRepo {
  id: number
  name: string
  html_url: string
  description: string | null
  created_at: string
  language: string | null
}

export interface GitHubUser {
  login: string
  name: string | null
  avatar_url: string
  html_url: string
}

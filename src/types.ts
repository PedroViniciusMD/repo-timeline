export interface GitHubRepo {
  id: number
  name: string
  html_url: string
  description: string | null
  created_at: string
  language: string | null
}

export interface ShowSummary {
  id: number
  name: string
  image: string | null
  genres: string[]
  rating: number | null
  status: string | null
  premiered: string | null
  network: string | null
}

export interface CastMember {
  id: number
  name: string
  character: string | null
  image: string | null
}

export interface Season {
  id: number
  number: number
  name: string | null
  episodes: number | null
  premiere_date: string | null
  end_date: string | null
}

export interface ShowDetail {
  id: number
  name: string
  type: string | null
  language: string | null
  genres: string[]
  status: string | null
  runtime: number | null
  premiered: string | null
  ended: string | null
  rating: number | null
  network: string | null
  country: string | null
  schedule: {
    time: string | null
    days: string[]
  }
  official_site: string | null
  imdb_url: string | null
  image: {
    medium: string | null
    original: string | null
  }
  summary: string | null
  cast: CastMember[]
  seasons: Season[]
}

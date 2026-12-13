import type { ShowDetail, ShowSummary } from '../types/show'
import { getJson } from './client'

export async function searchShows(query: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ q: query })
  const { data } = await getJson<{ data: ShowSummary[] }>(`/shows?${params}`, signal)
  return data
}

export async function getShow(id: number, signal?: AbortSignal) {
  const { data } = await getJson<{ data: ShowDetail }>(`/shows/${id}`, signal)
  return data
}

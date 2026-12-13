import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getShow, searchShows } from '../api/shows'

export const MIN_QUERY_LENGTH = 2

export function useShowSearch(query: string) {
  const term = query.trim()

  return useQuery({
    queryKey: ['shows', 'search', term.toLowerCase()],
    queryFn: ({ signal }) => searchShows(term, signal),
    enabled: term.length >= MIN_QUERY_LENGTH,
    placeholderData: keepPreviousData,
  })
}

export function useShow(id: number) {
  return useQuery({
    queryKey: ['shows', 'detail', id],
    queryFn: ({ signal }) => getShow(id, signal),
    enabled: Number.isInteger(id) && id > 0,
  })
}

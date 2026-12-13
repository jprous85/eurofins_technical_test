import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import SearchBar from '../components/shows/SearchBar'
import ShowCard from '../components/shows/ShowCard'
import ShowGrid, { ShowCardSkeleton } from '../components/shows/ShowGrid'
import ErrorState from '../components/ui/ErrorState'
import StatusMessage from '../components/ui/StatusMessage'
import { SearchIcon, TvIcon } from '../components/ui/icons'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { MIN_QUERY_LENGTH, useShowSearch } from '../hooks/useShows'

const SUGGESTIONS = ['Breaking Bad', 'The Office', 'Dark', 'Succession', 'Friends']

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const [term, setTerm] = useState(query)
  const debouncedTerm = useDebouncedValue(term)

  const { data: shows, isPending, isError, error, refetch, isFetching, isPlaceholderData } = useShowSearch(query)

  useEffect(() => {
    const next = debouncedTerm.trim()
    if (next !== (searchParams.get('q') ?? '')) {
      setSearchParams(next ? { q: next } : {}, { replace: true })
    }
  }, [debouncedTerm, searchParams, setSearchParams])

  const search = (value: string) => {
    setTerm(value)
    const next = value.trim()
    setSearchParams(next ? { q: next } : {}, { replace: true })
  }

  const hasQuery = query.length >= MIN_QUERY_LENGTH

  return (
    <>
      <section className="relative overflow-hidden bg-ink-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(251,191,36,0.18),transparent_55%)]" />
        <div className="relative mx-auto max-w-3xl px-4 pt-14 pb-16 text-center sm:px-6 sm:pt-20 sm:pb-20">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Find your next TV show</h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-ink-300">
            Search thousands of series and check ratings, cast and seasons at a glance.
          </p>
          <div className="mt-8 text-left">
            <SearchBar value={term} onChange={setTerm} onSubmit={() => search(term)} loading={hasQuery && isFetching} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-live="polite">
        {!hasQuery ? (
          <StatusMessage
            icon={<TvIcon className="size-7" />}
            title={query ? `Keep typing…` : 'Start with a title'}
            description={
              query
                ? `Enter at least ${MIN_QUERY_LENGTH} characters to search.`
                : 'Type the name of a series to see matching results. Not sure where to start? Try one of these:'
            }
            action={
              !query && (
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => search(suggestion)}
                      className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-ink-700 shadow-sm ring-1 ring-ink-200 transition hover:bg-ink-900 hover:text-white hover:ring-ink-900"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )
            }
          />
        ) : isPending ? (
          <ShowGrid busy>
            {Array.from({ length: 10 }, (_, i) => (
              <ShowCardSkeleton key={i} />
            ))}
          </ShowGrid>
        ) : isError ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : shows.length === 0 ? (
          <StatusMessage
            icon={<SearchIcon className="size-7" />}
            title="No shows found"
            description={
              <>
                We couldn't find anything matching <span className="font-medium text-ink-700">“{query}”</span>. Make
                sure the last word is complete, or try a different title.
              </>
            }
          />
        ) : (
          <>
            <p className="mb-5 text-sm text-ink-500">
              <span className="font-semibold text-ink-900">{shows.length}</span>{' '}
              {shows.length === 1 ? 'result' : 'results'} for{' '}
              <span className="font-medium text-ink-900">“{query}”</span>
            </p>
            <ShowGrid busy={isFetching && isPlaceholderData}>
              {shows.map((show) => (
                <ShowCard key={show.id} show={show} />
              ))}
            </ShowGrid>
          </>
        )}
      </section>
    </>
  )
}

import { useRef } from 'react'
import { CloseIcon, SearchIcon } from '../ui/icons'

interface Props {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  loading?: boolean
}

export default function SearchBar({ value, onChange, onSubmit, loading = false }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      className="relative"
    >
      <label htmlFor="show-search" className="sr-only">
        Search TV shows
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-400" />
      <input
        ref={inputRef}
        id="show-search"
        type="search"
        autoComplete="off"
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by title, e.g. Breaking Bad"
        className="h-14 w-full rounded-xl border-0 bg-white pr-12 pl-12 text-base text-ink-900 shadow-lg ring-1 shadow-ink-950/10 ring-ink-200 placeholder:text-ink-400 focus:ring-2 focus:ring-accent-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center">
        {loading ? (
          <span
            className="mr-1 size-5 animate-spin rounded-full border-2 border-ink-200 border-t-ink-600"
            aria-label="Searching"
          />
        ) : (
          value && (
            <button
              type="button"
              onClick={() => {
                onChange('')
                inputRef.current?.focus()
              }}
              className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-700"
              aria-label="Clear search"
            >
              <CloseIcon className="size-4" />
            </button>
          )
        )}
      </div>
    </form>
  )
}

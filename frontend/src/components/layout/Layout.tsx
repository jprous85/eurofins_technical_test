import { Link, Outlet } from 'react-router'
import { TvIcon } from '../ui/icons'

export default function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-ink-900"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-ink-900 text-accent-400">
              <TvIcon className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-ink-900">Showfinder</span>
          </Link>
          <span className="hidden text-sm text-ink-400 sm:block">TV show search</span>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-ink-200/70 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-ink-400 sm:px-6 lg:px-8">
          Data provided by{' '}
          <a
            href="https://www.tvmaze.com"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ink-600 hover:text-ink-900"
          >
            TVmaze
          </a>
          .
        </div>
      </footer>
    </div>
  )
}

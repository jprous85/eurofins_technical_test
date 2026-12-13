import { useState, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { ApiError } from '../api/client'
import GenreList from '../components/shows/GenreList'
import Poster from '../components/shows/Poster'
import Rating from '../components/shows/Rating'
import ErrorState from '../components/ui/ErrorState'
import StatusMessage from '../components/ui/StatusMessage'
import { ArrowLeftIcon, ExternalLinkIcon, SearchIcon, UserIcon } from '../components/ui/icons'
import { useShow } from '../hooks/useShows'
import { formatDate, formatSchedule, yearRange } from '../lib/format'
import type { CastMember, Season, ShowDetail } from '../types/show'

export default function ShowDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const { data: show, isPending, isError, error, refetch } = useShow(Number(id))

  const from = (location.state as { from?: string } | null)?.from
  const backLink = (
    <Link
      to={{ pathname: '/', search: from ?? '' }}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-300 transition hover:text-white"
    >
      <ArrowLeftIcon className="size-4" />
      {from ? 'Back to results' : 'Back to search'}
    </Link>
  )

  if (isError) {
    const notFound = error instanceof ApiError && error.isNotFound

    return (
      <>
        <div className="bg-ink-900">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">{backLink}</div>
        </div>
        {notFound ? (
          <StatusMessage
            icon={<SearchIcon className="size-7" />}
            title="Show not found"
            description="This show doesn't exist or is no longer available."
          />
        ) : (
          <ErrorState error={error} onRetry={() => refetch()} />
        )}
      </>
    )
  }

  if (isPending) {
    return <DetailSkeleton backLink={backLink} />
  }

  return (
    <article>
      <Hero show={show} backLink={backLink} />

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8">
        <div className="min-w-0 space-y-10">
          <Section title="Overview">
            <p className="max-w-3xl leading-relaxed text-ink-700">
              {show.summary ?? 'No summary is available for this show.'}
            </p>
          </Section>

          {show.seasons.length > 0 && (
            <Section title={`Seasons (${show.seasons.length})`}>
              <SeasonTable seasons={show.seasons} />
            </Section>
          )}

          {show.cast.length > 0 && (
            <Section title="Cast">
              <CastList cast={show.cast} />
            </Section>
          )}
        </div>

        <aside className="lg:pt-1">
          <Facts show={show} />
        </aside>
      </div>
    </article>
  )
}

function Hero({ show, backLink }: { show: ShowDetail; backLink: ReactNode }) {
  const years = yearRange(show.premiered, show.ended, show.status)
  const meta = [years, show.runtime && `${show.runtime} min`, show.network, show.language].filter(Boolean)

  return (
    <header className="relative overflow-hidden bg-ink-950">
      {show.image.original && (
        <img
          src={show.image.original}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full scale-110 object-cover opacity-25 blur-2xl"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/70 to-ink-950/40" />

      <div className="relative mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:px-8">
        {backLink}

        <div className="mt-6 flex flex-col gap-8 sm:flex-row sm:items-end">
          <Poster
            src={show.image.medium}
            alt={`${show.name} poster`}
            className="w-40 shrink-0 rounded-xl shadow-2xl ring-1 ring-white/10 sm:w-52"
          />

          <div className="min-w-0 pb-1">
            {show.status && <StatusBadge status={show.status} />}
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">{show.name}</h1>
            {meta.length > 0 && (
              <p className="mt-3 flex flex-wrap items-center gap-x-2 text-sm text-ink-300">
                {meta.map((item, index) => (
                  <span key={index} className="flex items-center gap-2">
                    {index > 0 && <span className="text-ink-500">•</span>}
                    {item}
                  </span>
                ))}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Rating value={show.rating} size="lg" />
              <GenreList genres={show.genres} variant="dark" />
            </div>

            {(show.official_site || show.imdb_url) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {show.official_site && <ExternalButton href={show.official_site}>Official site</ExternalButton>}
                {show.imdb_url && <ExternalButton href={show.imdb_url}>IMDb</ExternalButton>}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

function StatusBadge({ status }: { status: string }) {
  const running = status === 'Running'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        running ? 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/30' : 'bg-white/5 text-ink-200 ring-white/15'
      }`}
    >
      <span className={`size-1.5 rounded-full ${running ? 'bg-emerald-400' : 'bg-ink-300'}`} />
      {status}
    </span>
  )
}

function ExternalButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 text-sm font-medium text-white ring-1 ring-white/15 transition hover:bg-white/20"
    >
      {children}
      <ExternalLinkIcon className="size-4 opacity-70" />
    </a>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-ink-900">{title}</h2>
      {children}
    </section>
  )
}

function Facts({ show }: { show: ShowDetail }) {
  const facts: [string, string | null][] = [
    ['Type', show.type],
    ['Status', show.status],
    ['Premiered', formatDate(show.premiered)],
    ['Ended', formatDate(show.ended)],
    ['Schedule', formatSchedule(show.schedule.days, show.schedule.time)],
    ['Network', show.network],
    ['Country', show.country],
    ['Language', show.language],
    ['Runtime', show.runtime ? `${show.runtime} minutes` : null],
  ]

  return (
    <dl className="divide-y divide-ink-100 rounded-xl bg-white px-5 shadow-sm ring-1 ring-ink-200/70">
      {facts
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-ink-500">{label}</dt>
            <dd className="text-right font-medium text-ink-900">{value}</dd>
          </div>
        ))}
    </dl>
  )
}

const CAST_PREVIEW = 12

function CastList({ cast }: { cast: CastMember[] }) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? cast : cast.slice(0, CAST_PREVIEW)

  return (
    <>
      <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
        {visible.map((member) => (
          <li
            key={`${member.id}-${member.character}`}
            className="flex min-w-0 items-center gap-3 rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-ink-200/70"
          >
            {member.image ? (
              <img src={member.image} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg object-cover" />
            ) : (
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-400">
                <UserIcon className="size-6" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink-900">{member.name}</p>
              {member.character && <p className="truncate text-xs text-ink-500">as {member.character}</p>}
            </div>
          </li>
        ))}
      </ul>
      {cast.length > CAST_PREVIEW && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-4 text-sm font-medium text-ink-700 underline-offset-4 hover:text-ink-900 hover:underline"
        >
          {expanded ? 'Show less' : `Show all ${cast.length} cast members`}
        </button>
      )}
    </>
  )
}

function SeasonTable({ seasons }: { seasons: Season[] }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-ink-200/70">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ink-100 bg-ink-50/60 text-xs tracking-wide text-ink-500 uppercase">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">
              Season
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Episodes
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Premiere
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              End
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {seasons.map((season) => (
            <tr key={season.id} className="hover:bg-ink-50/60">
              <td className="px-4 py-3 font-medium text-ink-900">
                {season.name ? `${season.number}. ${season.name}` : `Season ${season.number}`}
              </td>
              <td className="px-4 py-3 text-ink-600">{season.episodes ?? '—'}</td>
              <td className="px-4 py-3 text-ink-600">{formatDate(season.premiere_date) ?? '—'}</td>
              <td className="px-4 py-3 text-ink-600">{formatDate(season.end_date) ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DetailSkeleton({ backLink }: { backLink: ReactNode }) {
  return (
    <div aria-busy="true" aria-label="Loading show">
      <div className="bg-ink-950">
        <div className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:px-8">
          {backLink}
          <div className="mt-6 flex flex-col gap-8 sm:flex-row sm:items-end">
            <div className="aspect-[2/3] w-40 animate-pulse rounded-xl bg-white/10 sm:w-52" />
            <div className="flex-1 space-y-4 pb-1">
              <div className="h-5 w-20 animate-pulse rounded-full bg-white/10" />
              <div className="h-10 w-2/3 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-white/10" />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl space-y-3 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-5 w-32 animate-pulse rounded bg-ink-200" />
        <div className="h-4 w-full max-w-3xl animate-pulse rounded bg-ink-100" />
        <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-ink-100" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded bg-ink-100" />
      </div>
    </div>
  )
}

import { Link, useLocation } from 'react-router'
import { yearOf } from '../../lib/format'
import type { ShowSummary } from '../../types/show'
import GenreList from './GenreList'
import Poster from './Poster'
import Rating from './Rating'

export default function ShowCard({ show }: { show: ShowSummary }) {
  const location = useLocation()
  const meta = [yearOf(show.premiered), show.network].filter(Boolean).join(' · ')

  return (
    <Link
      to={`/shows/${show.id}`}
      state={{ from: location.search }}
      className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-ink-200/70 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:ring-ink-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-900"
    >
      <div className="relative overflow-hidden">
        <Poster
          src={show.image}
          alt={`${show.name} poster`}
          className="w-full transition duration-300 group-hover:scale-[1.03]"
        />
        {show.rating !== null && (
          <div className="absolute top-2 right-2">
            <Rating value={show.rating} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div>
          <h3 className="line-clamp-2 leading-snug font-semibold text-ink-900">{show.name}</h3>
          {meta && <p className="mt-0.5 truncate text-xs text-ink-400">{meta}</p>}
        </div>
        <div className="mt-auto flex flex-col gap-2">
          <GenreList genres={show.genres} limit={2} />
          {show.rating === null && <Rating value={null} />}
        </div>
      </div>
    </Link>
  )
}

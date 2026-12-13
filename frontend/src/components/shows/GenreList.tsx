interface Props {
  genres: string[]
  limit?: number
  variant?: 'light' | 'dark'
}

export default function GenreList({ genres, limit, variant = 'light' }: Props) {
  if (genres.length === 0) {
    return null
  }

  const visible = limit ? genres.slice(0, limit) : genres
  const hidden = genres.length - visible.length
  const chip = variant === 'dark' ? 'bg-white/10 text-ink-100 ring-white/15' : 'bg-ink-50 text-ink-600 ring-ink-200'

  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Genres">
      {visible.map((genre) => (
        <li key={genre} className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${chip}`}>
          {genre}
        </li>
      ))}
      {hidden > 0 && <li className="px-1 py-0.5 text-xs text-ink-400">+{hidden}</li>}
    </ul>
  )
}

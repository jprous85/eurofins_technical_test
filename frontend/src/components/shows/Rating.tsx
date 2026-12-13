import { StarIcon } from '../ui/icons'

interface Props {
  value: number | null
  size?: 'sm' | 'lg'
}

export default function Rating({ value, size = 'sm' }: Props) {
  if (value === null) {
    return (
      <span className={`inline-flex items-center gap-1 text-ink-400 ${size === 'lg' ? 'text-base' : 'text-xs'}`}>
        <StarIcon className={size === 'lg' ? 'size-5' : 'size-3.5'} />
        Not rated
      </span>
    )
  }

  if (size === 'lg') {
    return (
      <span className="inline-flex items-baseline gap-1.5" aria-label={`Rated ${value} out of 10`}>
        <StarIcon className="size-6 self-center text-accent-400" />
        <span className="text-2xl font-semibold text-white">{value.toFixed(1)}</span>
        <span className="text-sm text-ink-300">/ 10</span>
      </span>
    )
  }

  return (
    <span
      className="inline-flex items-center gap-1 rounded-md bg-ink-950/80 px-1.5 py-0.5 text-xs font-semibold text-white backdrop-blur"
      aria-label={`Rated ${value} out of 10`}
    >
      <StarIcon className="size-3.5 text-accent-400" />
      {value.toFixed(1)}
    </span>
  )
}

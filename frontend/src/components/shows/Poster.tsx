import { TvIcon } from '../ui/icons'

interface Props {
  src: string | null
  alt: string
  className?: string
}

export default function Poster({ src, alt, className = '' }: Props) {
  if (!src) {
    return (
      <div
        className={`flex aspect-[2/3] items-center justify-center bg-gradient-to-br from-ink-100 to-ink-200 text-ink-300 ${className}`}
      >
        <TvIcon className="size-12" />
        <span className="sr-only">{alt}</span>
      </div>
    )
  }

  return <img src={src} alt={alt} loading="lazy" className={`aspect-[2/3] object-cover ${className}`} />
}

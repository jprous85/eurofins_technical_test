import type { ReactNode } from 'react'

export default function ShowGrid({ children, busy = false }: { children: ReactNode; busy?: boolean }) {
  return (
    <div
      aria-busy={busy}
      className={`grid grid-cols-2 gap-4 transition-opacity sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 ${busy ? 'opacity-60' : ''}`}
    >
      {children}
    </div>
  )
}

export function ShowCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-white ring-1 ring-ink-200/70" aria-hidden="true">
      <div className="aspect-[2/3] animate-pulse bg-ink-100" />
      <div className="space-y-2 p-3.5">
        <div className="h-4 w-3/4 animate-pulse rounded bg-ink-100" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-ink-100" />
        <div className="flex gap-1.5 pt-1">
          <div className="h-4 w-12 animate-pulse rounded-full bg-ink-100" />
          <div className="h-4 w-14 animate-pulse rounded-full bg-ink-100" />
        </div>
      </div>
    </div>
  )
}

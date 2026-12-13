import type { ReactNode } from 'react'

interface Props {
  icon: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  tone?: 'neutral' | 'danger'
}

export default function StatusMessage({ icon, title, description, action, tone = 'neutral' }: Props) {
  const iconStyles = tone === 'danger' ? 'bg-red-50 text-red-600' : 'bg-ink-100 text-ink-500'

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center"
    >
      <div className={`mb-5 flex size-14 items-center justify-center rounded-2xl ${iconStyles}`}>{icon}</div>
      <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
      {description && <p className="mt-2 text-sm leading-relaxed text-ink-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

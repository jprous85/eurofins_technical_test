export function yearOf(date: string | null) {
  return date ? date.slice(0, 4) : null
}

export function yearRange(premiered: string | null, ended: string | null, status: string | null) {
  const start = yearOf(premiered)
  if (!start) {
    return null
  }

  const end = yearOf(ended)
  if (end) {
    return end === start ? start : `${start} – ${end}`
  }

  return status === 'Running' ? `${start} – present` : start
}

export function formatDate(date: string | null) {
  if (!date) {
    return null
  }

  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(`${date}T00:00:00`),
  )
}

export function formatSchedule(days: string[], time: string | null) {
  if (days.length === 0) {
    return null
  }

  return time ? `${days.join(', ')} at ${time}` : days.join(', ')
}

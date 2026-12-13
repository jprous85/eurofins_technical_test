import { ApiError } from '../../api/client'
import Button from './Button'
import StatusMessage from './StatusMessage'
import { AlertIcon } from './icons'

interface Props {
  error: Error
  onRetry?: () => void
}

export default function ErrorState({ error, onRetry }: Props) {
  const message = error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'

  return (
    <StatusMessage
      tone="danger"
      icon={<AlertIcon className="size-7" />}
      title="We couldn't load the shows"
      description={message}
      action={onRetry && <Button onClick={onRetry}>Try again</Button>}
    />
  )
}

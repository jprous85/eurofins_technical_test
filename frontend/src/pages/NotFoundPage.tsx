import { Link } from 'react-router'
import StatusMessage from '../components/ui/StatusMessage'
import { SearchIcon } from '../components/ui/icons'

export default function NotFoundPage() {
  return (
    <StatusMessage
      icon={<SearchIcon className="size-7" />}
      title="Page not found"
      description="The page you are looking for doesn't exist."
      action={
        <Link to="/" className="text-sm font-medium text-ink-900 underline underline-offset-4">
          Go to search
        </Link>
      }
    />
  )
}

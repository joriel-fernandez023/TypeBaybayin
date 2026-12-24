import { Play } from 'lucide-react'
import { ButtonLink } from '../ui/Button'
import { SiteHeader } from './SiteHeader'

/** Header for the Tools page: the brand logo leads home, with a quick Play shortcut. */
export function ToolsHeader() {
  return (
    <SiteHeader>
      <ButtonLink to="/play" size="sm" aria-label="Play a round">
        <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" />
        Play
      </ButtonLink>
    </SiteHeader>
  )
}

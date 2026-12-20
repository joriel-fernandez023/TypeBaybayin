import { Trash2, Trophy } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/Button'
import { SiteHeader } from './SiteHeader'

interface RecordsHeaderProps {
  total: number
  onClear: () => void
}

/**
 * Header for the Records page: a local-storage reminder and the clear-all
 * action, which only appears once at least one round has been saved.
 */
export function RecordsHeader({ total, onClear }: RecordsHeaderProps) {
  return (
    <SiteHeader>
      <div className="flex items-center gap-2 sm:gap-3">
        <span
          className={cn(
            'items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-bold text-ink-soft',
            // On phones the reminder only shows when the clear button is absent, so both always fit.
            total === 0 ? 'inline-flex' : 'hidden md:inline-flex',
          )}
        >
          <Trophy className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
          <span className="md:hidden">Saved locally</span>
          <span className="hidden md:inline">Saved in this browser</span>
        </span>
        {total > 0 && (
          <Button
            variant="soft"
            size="sm"
            onClick={onClear}
            aria-label="Clear all records"
            className="text-clay-deep"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span aria-hidden="true" className="sm:hidden">
              Clear
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              Clear all records
            </span>
          </Button>
        )}
      </div>
    </SiteHeader>
  )
}

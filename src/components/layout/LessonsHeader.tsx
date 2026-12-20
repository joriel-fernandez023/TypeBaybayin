import { ArrowLeft, BookOpen, Sparkles } from 'lucide-react'
import { ButtonLink } from '../ui/Button'
import { SiteHeader } from './SiteHeader'

interface LessonsHeaderProps {
  isPractice: boolean
  completedCount: number
  totalLessons: number
}

/**
 * Header for the Lessons area. Lessons shows learning progress and a quick
 * Practice shortcut; the Practice page gets its own header with a way back.
 */
export function LessonsHeader({ isPractice, completedCount, totalLessons }: LessonsHeaderProps) {
  if (isPractice) {
    return (
      <SiteHeader>
        <ButtonLink to="/lessons" variant="soft" size="sm" aria-label="Back to lessons">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span aria-hidden="true" className="sm:hidden">
            Back
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            Back to lessons
          </span>
        </ButtonLink>
      </SiteHeader>
    )
  }

  return (
    <SiteHeader>
      <div className="flex items-center gap-2 sm:gap-3">
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-2.5 py-1.5 text-xs font-bold text-ink-soft sm:px-3">
          <BookOpen className="hidden h-3.5 w-3.5 text-gold-deep sm:block" aria-hidden="true" />
          <span className="tabular sr-only sm:hidden">
            {completedCount} of {totalLessons} lessons learned
          </span>
          <span aria-hidden="true" className="tabular sm:hidden">
            {completedCount}/{totalLessons}
          </span>
          <span aria-hidden="true" className="tabular hidden sm:inline">
            {completedCount} / {totalLessons} learned
          </span>
        </p>
        <ButtonLink to="/lessons/practice" size="sm" aria-label="Open practice">
          <Sparkles className="h-4 w-4 text-gold-deep" aria-hidden="true" />
          <span aria-hidden="true" className="hidden sm:inline">
            Practice
          </span>
        </ButtonLink>
      </div>
    </SiteHeader>
  )
}

import { useEffect, useState } from 'react'
import { Menu, Play, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { ButtonLink } from '../ui/Button'
import { SiteHeader } from './SiteHeader'

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'tools', label: 'Tools' },
  { id: 'records', label: 'Records' },
] as const

type SectionId = (typeof SECTIONS)[number]['id']

/** Tracks which home-page section is in view so the matching header link stays highlighted. */
function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>('home')

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const threshold = 160
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8
      let current: SectionId = 'home'
      if (atBottom) {
        current = 'records'
      } else {
        for (const section of SECTIONS) {
          const element = document.getElementById(section.id)
          if (element && element.getBoundingClientRect().top <= threshold) current = section.id
        }
      }
      setActive((previous) => (previous === current ? previous : current))
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return active
}

/**
 * Header for the main page only: section links that scroll the home page plus
 * the Play button that opens the game setup. Other pages never show these links.
 */
export function HomeHeader() {
  const [open, setOpen] = useState(false)
  const activeSection = useActiveSection()
  const close = () => setOpen(false)

  return (
    <SiteHeader
      onLogoClick={close}
      belowClassName="md:hidden"
      below={
        open ? (
          <div id="mobile-menu" className="rounded-2xl bg-cream p-2">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {SECTIONS.map((section) => {
                const active = activeSection === section.id
                return (
                  <Link
                    key={section.id}
                    to={{ pathname: '/', hash: `#${section.id}` }}
                    onClick={close}
                    aria-current={active ? 'location' : undefined}
                    className={cn(
                      'flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold transition-colors',
                      active ? 'bg-ink text-cream' : 'text-ink hover:bg-ink/5',
                    )}
                  >
                    {section.label}
                  </Link>
                )
              })}
            </nav>
            <div className="mt-2 border-t border-dashed border-line px-1 pb-1 pt-3 sm:hidden">
              <ButtonLink to="/play" size="md" onClick={close} className="w-full">
                <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" />
                Play
              </ButtonLink>
            </div>
          </div>
        ) : undefined
      }
    >
      <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
        {SECTIONS.map((section) => {
          const active = activeSection === section.id
          return (
            <Link
              key={section.id}
              to={{ pathname: '/', hash: `#${section.id}` }}
              onClick={close}
              aria-current={active ? 'location' : undefined}
              className={cn(
                'relative rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                active ? 'text-ink' : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
              )}
            >
              {section.label}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-4 -bottom-0.5 h-[3px] rounded-full bg-gold transition-all duration-200',
                  active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0',
                )}
              />
            </Link>
          )
        })}
      </nav>

      <div className="flex items-center gap-2">
        <div className="hidden sm:block">
          <ButtonLink to="/play" size="sm" onClick={close}>
            <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" />
            Play
          </ButtonLink>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="grid h-11 w-11 place-items-center rounded-xl border-2 border-ink/15 bg-cream text-ink transition-colors hover:border-ink md:hidden"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    </SiteHeader>
  )
}

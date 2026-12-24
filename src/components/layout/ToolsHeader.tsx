import { useEffect, useState } from 'react'
import { Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { ButtonLink } from '../ui/Button'
import { SiteHeader } from './SiteHeader'

const TOOL_SECTIONS = [
  { id: 'translator-sandbox', label: 'Translator Sandbox' },
  { id: 'document-translator', label: 'Document Translator' },
  { id: 'baybayin-font', label: 'Baybayin Font' },
] as const

type ToolSectionId = (typeof TOOL_SECTIONS)[number]['id']

/** Tracks which tool section is in view so the matching header button stays highlighted. */
function useActiveToolSection(): ToolSectionId | null {
  const [active, setActive] = useState<ToolSectionId | null>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 72
      const threshold = headerHeight + 40
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8
      let current: ToolSectionId | null = null
      if (atBottom) {
        current = 'baybayin-font'
      } else {
        for (const section of TOOL_SECTIONS) {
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

function ToolTabs({ active }: { active: ToolSectionId | null }) {
  return (
    <nav aria-label="Tools on this page">
      <ol className="grid grid-cols-3 gap-1.5 md:flex md:items-center">
        {TOOL_SECTIONS.map((section) => {
          const current = active === section.id
          return (
            <li key={section.id} className="min-w-0">
              <Link
                to={{ pathname: '/tools', hash: `#${section.id}` }}
                aria-current={current ? 'location' : undefined}
                className={cn(
                  'flex h-full w-full items-center justify-center rounded-xl border-2 px-1.5 py-2 text-center text-[0.68rem] font-bold leading-[1.15] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep md:whitespace-nowrap md:rounded-full md:px-3.5 md:py-2 md:text-[0.82rem] md:leading-none',
                  current
                    ? 'border-ink bg-ink text-cream shadow-[2px_2px_0_0_var(--color-gold)]'
                    : 'border-ink/12 bg-cream/70 text-ink-soft hover:border-ink hover:text-ink',
                )}
              >
                <span className="text-balance">{section.label}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Header for the Tools page: section jump buttons, brand logo and a quick Play shortcut. */
export function ToolsHeader() {
  const active = useActiveToolSection()

  return (
    <SiteHeader
      below={<ToolTabs active={active} />}
      belowClassName="lg:hidden"
    >
      <div className="hidden lg:block">
        <ToolTabs active={active} />
      </div>
      <div className="flex items-center gap-2">
        <ButtonLink to="/play" size="sm" aria-label="Play a round">
          <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" />
          Play
        </ButtonLink>
      </div>
    </SiteHeader>
  )
}

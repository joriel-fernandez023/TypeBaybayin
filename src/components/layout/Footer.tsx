import { BookOpen, Gamepad2, Home, Mail, Trophy, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toBaybayin } from '../../lib/baybayin'
import { Bb } from '../ui/BaybayinText'
import { Logo } from './Logo'

const BAYBAYIN = toBaybayin('baybayin')

const EXPLORE = [
  { to: '/#home', label: 'Home', icon: Home },
  { to: '/play', label: 'Play a round', icon: Gamepad2 },
  { to: '/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/lessons/practice', label: 'Practice mode', icon: BookOpen },
  { to: '/tools', label: 'Tools', icon: Wrench },
  { to: '/records', label: 'Local records', icon: Trophy },
]

export function Footer() {
  return (
    <footer className="grain weave-dark relative overflow-hidden bg-ink text-cream">
      <div
        aria-hidden="true"
        className="bb pointer-events-none absolute -right-6 -bottom-10 text-[11rem] leading-none text-gold-light/[0.07] select-none sm:text-[16rem]"
      >
        {BAYBAYIN}
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.4fr_1fr_1.1fr] lg:gap-14 lg:py-16">
        <div>
          <Logo tone="dark" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/70">
            A free, interactive place to learn the Baybayin script of the pre-colonial Philippines — its characters,
            its writing rules, and the joy of reading it.
          </p>
          <p className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-gold-light/25 bg-cream/5 px-4 py-2 text-sm text-cream/80">
            <Bb latin="salamat" className="text-lg text-gold-light" />
            <span>Thank you for keeping the script alive.</span>
          </p>

          <div className="mt-6">
            <h3 className="eyebrow text-gold-light">Feedback</h3>
            <p className="mt-2 text-sm leading-relaxed text-cream/70">
              Found a bug, spotted a wrong reading, or have a suggestion?
            </p>
            <a
              href="mailto:jorielcelofernandez@gmail.com"
              className="mt-3 inline-flex max-w-full items-center gap-2.5 rounded-full border border-gold-light/25 bg-cream/5 px-4 py-2 text-sm font-medium text-cream/85 transition-colors hover:border-gold-light/60 hover:text-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-light"
            >
              <Mail className="h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
              <span className="break-all">jorielcelofernandez@gmail.com</span>
            </a>
          </div>
        </div>

        <div>
          <h3 className="eyebrow text-gold-light">Explore</h3>
          <ul className="mt-4 space-y-2.5">
            {EXPLORE.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="group inline-flex items-center gap-2.5 text-sm font-medium text-cream/75 transition-colors hover:text-gold-light"
                >
                  <item.icon className="h-4 w-4 text-gold-light/70 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow text-gold-light">A note on records</h3>
          <p className="mt-4 text-sm leading-relaxed text-cream/70">
            TypeBaybayin has no accounts and no servers. Your attempts, accuracy, speed and lesson progress are saved
            only in this browser&apos;s local storage, per vocabulary language, game mode and time limit. Tagalog and
            English records stay in separate books.
          </p>
          <p className="mt-4 text-xs leading-relaxed text-cream/45">
            Baybayin spellings follow the Modern Baybayin chart and rules taught in the lessons: five distinct vowels,
            four distinct vowel marks (e bar above, i ring above, o ring below, u bar below), an x-shaped kudlit below
            for final consonants, and 23 consonants from Ba to Za including a dedicated RA glyph.
          </p>
        </div>
      </div>

      <div className="relative border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-5 py-5 text-xs text-cream/50 sm:flex-row sm:items-center sm:px-8">
          <p>© {new Date().getFullYear()} TypeBaybayin. Learn the script. Read the islands.</p>
          <p className="inline-flex items-center gap-2">
            <span className="bb" aria-hidden="true">
              {BAYBAYIN}
            </span>
            <span aria-hidden="true">·</span>
            <span>Baybayin</span>
            <span aria-hidden="true">·</span>
            <span>Tagalog &amp; English</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

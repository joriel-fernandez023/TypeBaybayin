import { useState } from 'react'
import { AlertCircle, Check, Copy, Download, Keyboard, Sparkles, Type } from 'lucide-react'
import standardFontUrl from '../../assets/ModernBaybayin.ttf?url'
import latinFontUrl from '../../assets/ModernBaybayinLatin.ttf?url'
import { encodeBaybayinPreserving } from '../../lib/baybayin'
import { cn } from '../../lib/utils'

const SMART_SAMPLE = 'Magandang umaga po! Salamat, 2026!'
const STANDARD_SAMPLE = 'Magandang umaga po! 2026'

const INSTALL_STEPS = [
  {
    number: '01',
    title: 'Download',
    body: 'Pick the font that fits what you need and download its .ttf file. Both are ready to install right away — no account needed.',
  },
  {
    number: '02',
    title: 'Install',
    body: 'Windows: right-click the file and choose Install (or Install for all users). macOS: double-click the file, then choose Install Font in Font Book.',
  },
  {
    number: '03',
    title: 'Use it',
    body: 'Restart Word, PowerPoint or your browser, then choose Modern Baybayin or Modern Baybayin Latin from the font menu.',
  },
]

const DOWNLOAD_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink bg-gold px-5 py-2.5 text-sm font-bold leading-none text-ink shadow-[2px_2px_0_0_var(--color-ink)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_var(--color-ink)] active:translate-y-0 active:shadow-none'

function CopyButton({
  text,
  label = 'Copy sample',
  tone = 'light',
}: {
  text: string
  label?: string
  tone?: 'light' | 'dark'
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard access can be blocked; the sample stays visible for manual copying.
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
        tone === 'dark'
          ? 'border-cream/20 text-cream/85 hover:border-gold-light hover:text-gold-light'
          : 'border-line bg-cream text-ink-soft hover:border-ink hover:text-ink',
      )}
    >
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? 'Copied' : label}
    </button>
  )
}

export function FontTool() {
  const [tryText, setTryText] = useState('Salamat po!')
  const standardSpecimen = encodeBaybayinPreserving(STANDARD_SAMPLE).text

  return (
    <div>
      <div className="max-w-3xl">
        <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
          Baybayin Font
        </h2>
        <p className="mt-2 text-base leading-relaxed text-ink-soft">
          Bring Baybayin to your own documents, slides and spreadsheets. Install the standard Modern Baybayin font to
          type or paste Baybayin glyphs, or install the smart Latin-typing font to write ordinary Latin letters and watch
          them shape into Baybayin syllables as you type.
        </p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {/* Standard font */}
        <article className="flex flex-col rounded-3xl border-2 border-ink/12 bg-cream p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow text-[0.64rem] text-gold-deep">Standard · .ttf</p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-tight text-ink">
                Modern Baybayin
              </h3>
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-line bg-parchment text-ink">
              <Type className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            The standard font behind every TypeBaybayin glyph. It includes the complete Modern Baybayin chart plus Latin
            letters, numbers and common symbols, so Baybayin and ordinary text can sit together on one line.
          </p>

          <div className="mt-4 rounded-2xl border-2 border-ink bg-ink px-4 py-6 text-center">
            <p className="eyebrow text-[0.62rem] text-gold-light">Specimen</p>
            <p className="bb bb-wrap mt-3 text-[1.9rem] leading-[1.9] text-gold-light sm:text-[2.2rem]">
              {standardSpecimen}
            </p>
            <p className="mt-3 text-[0.68rem] font-semibold text-cream/45">
              Copy Baybayin text from TypeBaybayin, then set it in this font.
            </p>
          </div>

          <ul className="mt-4 flex flex-wrap gap-2 text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">
            <li className="rounded-full border border-line bg-parchment px-3 py-1.5">Baybayin chart</li>
            <li className="rounded-full border border-line bg-parchment px-3 py-1.5">Latin &amp; symbols</li>
            <li className="rounded-full border border-line bg-parchment px-3 py-1.5">Used in DOCX</li>
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-dashed border-ink/15 pt-5">
            <a href={standardFontUrl} download="ModernBaybayin.ttf" className={DOWNLOAD_BUTTON}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download .ttf
            </a>
            <CopyButton text={standardSpecimen} label="Copy specimen" />
          </div>
        </article>

        {/* Smart Latin-typing font */}
        <article className="flex flex-col rounded-3xl border-2 border-ink bg-cream p-5 shadow-hard sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow inline-flex items-center gap-1.5 text-[0.64rem] text-gold-deep">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Smart Latin-typing · .ttf
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-tight text-ink">
                Modern Baybayin Latin
              </h3>
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-ink bg-gold-pale text-ink">
              <Keyboard className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Type Latin letters the way you normally do and the font&apos;s OpenType rules turn each consonant-vowel pair
            into the right Baybayin syllable. No switching keyboards, no copying glyphs. <strong>salamat</strong> becomes
            Baybayin while you type it.
          </p>

          <div className="mt-4 rounded-2xl border-2 border-ink bg-ink px-4 py-5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="smart-font-try" className="eyebrow text-[0.62rem] text-gold-light">
                Try it — type Latin
              </label>
              <CopyButton text={SMART_SAMPLE} tone="dark" />
            </div>
            <input
              id="smart-font-try"
              value={tryText}
              onChange={(event) => setTryText(event.target.value)}
              maxLength={80}
              placeholder="Salamat po!"
              autoComplete="off"
              spellCheck={false}
              className="mt-3 w-full rounded-xl border border-cream/15 bg-cream/[0.06] px-3.5 py-2.5 text-base text-cream placeholder:text-cream/35 focus:border-gold-light focus:outline-none"
            />
            <div className="mt-4 flex min-h-[5.5rem] items-center justify-center rounded-xl border border-cream/10 bg-cream/[0.045] px-3 py-4">
              {tryText ? (
                <p className="bb-latin w-full break-words text-center text-[1.8rem] leading-[1.9] text-gold-light sm:text-[2.1rem]">
                  {tryText}
                </p>
              ) : (
                <p className="text-center text-xs text-cream/45">Type a word above to see it shaped live.</p>
              )}
            </div>
          </div>

          <ul className="mt-4 flex flex-wrap gap-2 text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">
            <li className="rounded-full border border-line bg-parchment px-3 py-1.5">Abugida rules</li>
            <li className="rounded-full border border-line bg-parchment px-3 py-1.5">ng digraph</li>
            <li className="rounded-full border border-line bg-parchment px-3 py-1.5">Final consonants</li>
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-dashed border-ink/15 pt-5">
            <a href={latinFontUrl} download="ModernBaybayinLatin.ttf" className={DOWNLOAD_BUTTON}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download .ttf
            </a>
            <span className="text-xs leading-relaxed text-ink-muted">
              Works in Word, PowerPoint and modern browsers.
            </span>
          </div>
        </article>
      </div>

      {/* Install steps */}
      <div className="mt-4 rounded-3xl border-2 border-ink/12 bg-parchment-deep/55 p-5 sm:p-6">
        <p className="eyebrow text-gold-deep">Install in three steps</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {INSTALL_STEPS.map((step) => (
            <div key={step.number} className="rounded-2xl border border-line bg-cream p-4">
              <span className="font-display text-lg font-semibold italic text-gold-deep">{step.number}</span>
              <h4 className="mt-1 font-display text-lg font-semibold tracking-tight text-ink">{step.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{step.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Which font & caveats */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border-2 border-ink/12 bg-cream p-5 sm:p-6">
          <p className="eyebrow text-gold-deep">Which font should I use?</p>
          <dl className="mt-4 space-y-3.5 text-sm leading-relaxed">
            <div>
              <dt className="font-bold text-ink">Modern Baybayin (standard)</dt>
              <dd className="mt-0.5 text-ink-soft">
                Best when you already have Baybayin text — copied from the Translator Sandbox, downloaded as a converted
                DOCX, or typed with a Baybayin keyboard. It also shows Latin letters, digits and punctuation normally,
                so mixed lines stay readable. The Document Translator&apos;s DOCX download uses this font; the PDF and HTML
                downloads embed it for you.
              </dd>
            </div>
            <div>
              <dt className="font-bold text-ink">Modern Baybayin Latin (smart)</dt>
              <dd className="mt-0.5 text-ink-soft">
                Best for typing fresh text straight into Word, PowerPoint or a web page. Consonant + vowel pairs become
                one syllable, <span className="font-semibold text-ink">ng</span> is treated as a single letter, and a
                consonant with no vowel after it becomes a final consonant with the krus-kudlit. Hyphens and spaces
                separate syllables, and letters outside the chart (like <span className="font-semibold text-ink">é</span>)
                stay as typed.
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-3xl border-2 border-ink bg-ink p-5 text-cream shadow-hard-gold sm:p-6">
          <p className="eyebrow inline-flex items-center gap-2 text-gold-light">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            Good to know
          </p>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-cream/75">
            <li className="flex gap-2.5">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-light" />
              <span>
                The smart font needs an app that applies OpenType ligatures. Desktop Word, PowerPoint and current
                browsers do; <strong className="font-semibold text-cream">Excel and some basic editors may not</strong>,
                so typed Latin can stay Latin there. Use the sandbox to translate first, then paste the result with the
                standard font.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-light" />
              <span>
                In Microsoft Word, click the text in the smart font, open{' '}
                <strong className="font-semibold text-cream">Font → Advanced → Ligatures</strong>, and choose{' '}
                <strong className="font-semibold text-cream">Standard</strong> or{' '}
                <strong className="font-semibold text-cream">All</strong>. Restart Word after installing the font so the
                updated file is picked up.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-light" />
              <span>
                Spelling still matters. The smart font writes exactly the letters you type, so use the sandbox or
                lessons when you want the Modern Baybayin spelling rules applied for you.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-light" />
              <span>
                If a converted DOCX opens with missing glyphs on another computer, install Modern Baybayin there too —
                or share the converted PDF, which carries the font inside the file.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

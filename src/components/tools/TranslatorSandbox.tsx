import { useMemo, useState } from 'react'
import { ArrowLeft, Check, Copy, Eraser, Languages } from 'lucide-react'
import {
  BB,
  decodeBaybayin,
  encodeBaybayinPreserving,
  toBaybayin,
} from '../../lib/baybayin'
import { cn } from '../../lib/utils'

type SandboxDirection = 'latin-to-baybayin' | 'baybayin-to-latin'

const SANDBOX_EXAMPLES = ['Magandang umaga po', 'Salamat', 'The quick fox jumps', 'Zebra']
const SANDBOX_BAYBAYIN_EXAMPLES = ['Salamat', 'Kumusta ka', 'The quick fox', 'Zebra'].map((example) =>
  toBaybayin(example),
)
const SANDBOX_LATIN_LIMIT = 280
const SANDBOX_BAYBAYIN_LIMIT = 2000
const SKIPPED_MARK_NAMES: Record<string, string> = {
  [BB.VOWEL_I]: 'legacy kudlit above',
  [BB.VOWEL_U]: 'legacy kudlit below',
  [BB.VIRAMA]: 'krus-kudlit',
  [BB.PAMUDPOD]: 'pamudpod',
}

interface TranslatorSandboxProps {
  eyebrow?: string | null
  title?: string
  description?: string
  onBack?: () => void
  backLabel?: string
  className?: string
}

/**
 * Live Latin ↔ Baybayin translator. Shared by the Practice page and the Tools
 * page. Latin → Baybayin keeps numbers, punctuation, symbols and line breaks
 * intact while converting supported Latin words through the abugida rules.
 */
export function TranslatorSandbox({
  eyebrow = 'Free tool',
  title = 'Translator sandbox',
  description = 'Type Tagalog or English in Latin letters to turn it into Baybayin, or paste Baybayin script to read it back in Latin letters. There is no language switch here — the sandbox handles both. Nothing is saved — experiment freely.',
  onBack,
  backLabel = 'All activities',
  className,
}: TranslatorSandboxProps) {
  const [copied, setCopied] = useState(false)
  const [sandboxDirection, setSandboxDirection] = useState<SandboxDirection>('latin-to-baybayin')
  const [sandboxText, setSandboxText] = useState('')
  const [sandboxBaybayinText, setSandboxBaybayinText] = useState('')

  const sandboxToBaybayin = sandboxDirection === 'latin-to-baybayin'
  const encodedSandbox = useMemo(() => encodeBaybayinPreserving(sandboxText), [sandboxText])
  const decodedSandbox = useMemo(() => decodeBaybayin(sandboxBaybayinText), [sandboxBaybayinText])
  const sandboxInput = sandboxToBaybayin ? sandboxText : sandboxBaybayinText
  const sandboxLimit = sandboxToBaybayin ? SANDBOX_LATIN_LIMIT : SANDBOX_BAYBAYIN_LIMIT
  const sandboxOutput = sandboxToBaybayin ? encodedSandbox.text : decodedSandbox.text
  const hasSandboxOutput = sandboxToBaybayin ? encodedSandbox.text.length > 0 : decodedSandbox.glyphs > 0
  const sandboxSkipped = sandboxToBaybayin ? encodedSandbox.unsupported : decodedSandbox.skipped

  function updateSandboxInput(value: string) {
    setCopied(false)
    if (sandboxToBaybayin) setSandboxText(value)
    else setSandboxBaybayinText(value)
  }

  function chooseSandboxDirection(direction: SandboxDirection) {
    setSandboxDirection(direction)
    setCopied(false)
  }

  async function copySandboxOutput() {
    if (!hasSandboxOutput) return
    try {
      await navigator.clipboard.writeText(sandboxOutput)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard access can be blocked; the text stays visible for manual copying.
    }
  }

  return (
    <div className={className}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border-2 border-ink/12 bg-cream px-4 py-2 text-sm font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel}
        </button>
      )}

      <div className={cn('max-w-2xl', onBack && 'mt-5')}>
        {eyebrow && (
          <p className="eyebrow inline-flex items-center gap-2 text-gold-deep">
            <Languages className="h-4 w-4" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            'font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl',
            eyebrow && 'mt-2',
          )}
        >
          {title}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-ink-soft">{description}</p>
        <div
          role="group"
          aria-label="Translation direction"
          className="mt-5 inline-flex rounded-full border-2 border-ink/12 bg-cream p-1"
        >
          <button
            type="button"
            aria-pressed={sandboxToBaybayin}
            onClick={() => chooseSandboxDirection('latin-to-baybayin')}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-bold transition-colors',
              sandboxToBaybayin ? 'bg-ink text-cream' : 'text-ink-soft hover:bg-parchment hover:text-ink',
            )}
          >
            Latin → Baybayin
          </button>
          <button
            type="button"
            aria-pressed={!sandboxToBaybayin}
            onClick={() => chooseSandboxDirection('baybayin-to-latin')}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-bold transition-colors',
              !sandboxToBaybayin ? 'bg-ink text-cream' : 'text-ink-soft hover:bg-parchment hover:text-ink',
            )}
          >
            Baybayin → Latin
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border-2 border-ink/12 bg-cream p-5 sm:p-6">
          <label htmlFor="sandbox-input" className="eyebrow text-[0.64rem] text-ink-muted">
            {sandboxToBaybayin ? 'Tagalog or English · Latin letters' : 'Baybayin · word, phrase or paragraph'}
          </label>
          <textarea
            id="sandbox-input"
            value={sandboxInput}
            onChange={(event) => updateSandboxInput(event.target.value)}
            rows={5}
            maxLength={sandboxLimit}
            spellCheck={sandboxToBaybayin ? undefined : false}
            autoCorrect={sandboxToBaybayin ? undefined : 'off'}
            autoCapitalize={sandboxToBaybayin ? undefined : 'none'}
            placeholder={
              sandboxToBaybayin ? 'Halimbawa: Magandang umaga po! / The quick fox' : toBaybayin('magandang umaga')
            }
            className={cn(
              'mt-2 w-full resize-y rounded-2xl border-2 border-ink/15 bg-parchment/50 px-4 py-3 text-ink transition-colors focus:border-ink focus:outline-none',
              sandboxToBaybayin
                ? 'text-lg leading-relaxed placeholder:text-ink-muted/70'
                : 'bb whitespace-pre-wrap break-words text-[1.5rem] leading-[1.9] placeholder:text-ink-muted/50',
            )}
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[0.66rem] font-bold uppercase tracking-wider text-ink-muted">Try</span>
            {sandboxToBaybayin
              ? SANDBOX_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => updateSandboxInput(example)}
                    className="rounded-full border-2 border-line bg-parchment px-3 py-1.5 text-xs font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink"
                  >
                    {example}
                  </button>
                ))
              : SANDBOX_BAYBAYIN_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => updateSandboxInput(example)}
                    className="bb rounded-full border-2 border-line bg-parchment px-3.5 py-2 text-[1.05rem] leading-none text-ink-soft transition-colors hover:border-ink hover:text-ink"
                  >
                    {example}
                  </button>
                ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs text-ink-muted">
              {sandboxInput.length} / {sandboxLimit} characters
            </p>
            <button
              type="button"
              onClick={() => updateSandboxInput('')}
              disabled={sandboxInput.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-40"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-col rounded-3xl border-2 border-ink bg-ink p-5 text-cream shadow-hard-gold sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="eyebrow text-[0.64rem] text-gold-light">
              {sandboxToBaybayin ? (
                <>
                  Baybayin · <span className="bb">{toBaybayin('baybayin')}</span>
                </>
              ) : (
                'Latin · reading'
              )}
            </span>
            <button
              type="button"
              onClick={copySandboxOutput}
              disabled={!hasSandboxOutput}
              className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 px-3 py-1.5 text-xs font-bold text-cream/85 transition-colors hover:border-gold-light hover:text-gold-light disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="mt-3 flex min-h-[13rem] flex-1 items-center justify-center rounded-2xl border border-cream/10 bg-cream/[0.045] px-4 py-6">
            {hasSandboxOutput ? (
              sandboxToBaybayin ? (
                <p className="bb bb-wrap max-w-full whitespace-pre-wrap break-words text-center text-[2rem] leading-[2] text-gold-light sm:text-[2.6rem]">
                  {sandboxOutput}
                </p>
              ) : (
                <p
                  className={cn(
                    'max-w-full whitespace-pre-wrap break-words font-display text-[1.55rem] leading-[1.45] text-gold-light sm:text-[1.85rem]',
                    sandboxOutput.length > 64 || sandboxOutput.includes('\n') ? 'w-full text-left' : 'text-center',
                  )}
                >
                  {sandboxOutput}
                </p>
              )
            ) : (
              <p className="max-w-xs text-center text-sm leading-relaxed text-cream/45">
                {sandboxToBaybayin
                  ? 'Your Baybayin will appear here as you type.'
                  : 'Paste Baybayin script above and its Latin reading will appear here.'}
              </p>
            )}
          </div>

          {sandboxSkipped.length > 0 &&
            (sandboxToBaybayin ? (
              <p className="mt-3 rounded-xl border border-gold-light/30 bg-gold-light/10 px-3.5 py-2.5 text-xs leading-relaxed text-gold-light">
                The chart has no glyph for{' '}
                <span className="font-bold uppercase">{sandboxSkipped.join(', ')}</span>. Those letters were kept as
                typed — try rephrasing with the letters shown in the chart.
              </p>
            ) : (
              <p className="mt-3 rounded-xl border border-gold-light/30 bg-gold-light/10 px-3.5 py-2.5 text-xs leading-relaxed text-gold-light">
                Some marks had no consonant to attach to and were skipped:{' '}
                <span className="font-bold">
                  {sandboxSkipped.map((mark) => SKIPPED_MARK_NAMES[mark] ?? mark).join(', ')}
                </span>
                . Check that the pasted Baybayin is complete.
              </p>
            ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-2xl border border-line bg-cream/70 p-5 text-sm text-ink-soft sm:grid-cols-2 lg:grid-cols-4">
        <p>
          <span className="font-bold text-ink">Five vowels, four distinct marks.</span> Bar above makes e, ring above
          makes i, ring below makes o and bar below makes u — every vowel is kept exactly, so “be” and “bi” never share
          a glyph.
        </p>
        <p>
          <span className="font-bold text-ink">23 consonants including C, F, J, Ñ, Q, V, X and Z.</span> Ña has its own
          row between Na and Nga, and D and R are separate too.
        </p>
        <p>
          <span className="font-bold text-ink">Final consonants use the x-shaped kudlit below.</span> Pasted legacy
          Baybayin with krus-kudlit or pamudpod is also read correctly.
        </p>
        <p>
          <span className="font-bold text-ink">Numbers, punctuation and symbols stay intact.</span> Hyphens keep
          syllable groups apart and remain visible: pag-ibig becomes pag + - + ibig, each with its own final consonant.
        </p>
      </div>
    </div>
  )
}

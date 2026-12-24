import { FileText, Languages, Type } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ToolsHeader } from '../components/layout/ToolsHeader'
import { DocumentTranslator } from '../components/tools/DocumentTranslator'
import { FontTool } from '../components/tools/FontTool'
import { TranslatorSandbox } from '../components/tools/TranslatorSandbox'

const JUMP_LINKS = [
  { id: 'translator-sandbox', number: '01', label: 'Translator Sandbox', icon: Languages },
  { id: 'document-translator', number: '02', label: 'Document Translator', icon: FileText },
  { id: 'baybayin-font', number: '03', label: 'Baybayin Font', icon: Type },
] as const

export function ToolsPage() {
  return (
    <>
      <ToolsHeader />

      {/* Page header */}
      <section className="relative overflow-hidden border-b border-line bg-parchment-deep/70">
        <div aria-hidden="true" className="weave absolute inset-0 opacity-70" />
        <div className="relative mx-auto max-w-7xl px-5 pb-9 pt-10 sm:px-8 sm:pb-10 sm:pt-14">
          <div className="max-w-2xl">
            <p className="eyebrow inline-flex items-center gap-2.5 text-gold-deep">
              <span className="h-px w-7 bg-gold-deep/60" aria-hidden="true" />
              Free tools
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance sm:text-5xl">
              <em className="italic text-gold-deep">Tools</em>
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-soft sm:text-[1.05rem]">
              Everything you need to write Baybayin beyond the lessons: a live translator sandbox, a document translator
              for PDF and Word files, and downloadable fonts — including one that turns Latin typing into Baybayin as
              you go.
            </p>
          </div>

          <nav aria-label="Tools on this page" className="mt-7 flex flex-wrap gap-2">
            {JUMP_LINKS.map((link) => (
              <Link
                key={link.id}
                to={{ pathname: '/tools', hash: `#${link.id}` }}
                className="group inline-flex items-center gap-2 rounded-full border-2 border-line bg-cream px-4 py-2 text-sm font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink"
              >
                <link.icon className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                <span className="tabular text-xs font-bold text-gold-deep">{link.number}</span>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <section id="translator-sandbox" className="scroll-mt-24 py-10 sm:py-12">
          <TranslatorSandbox
            eyebrow="Tool 01"
            title="Translator Sandbox"
            description="Type Tagalog or English in Latin letters and watch it turn into Baybayin live, or paste Baybayin script to read it back in Latin letters. There is no language switch here — the sandbox handles both. Numbers, punctuation, symbols, line breaks and unsupported letters all stay intact. Nothing is saved — experiment freely."
          />
        </section>

        <section id="document-translator" className="scroll-mt-24 border-t border-dashed border-ink/15 py-10 sm:py-12">
          <DocumentTranslator />
        </section>

        <section id="baybayin-font" className="scroll-mt-24 border-t border-dashed border-ink/15 py-10 sm:py-12">
          <FontTool />
        </section>
      </div>
    </>
  )
}

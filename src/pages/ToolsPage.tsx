import { ToolsHeader } from '../components/layout/ToolsHeader'
import { DocumentTranslator } from '../components/tools/DocumentTranslator'
import { FontTool } from '../components/tools/FontTool'
import { TranslatorSandbox } from '../components/tools/TranslatorSandbox'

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
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <section id="translator-sandbox" className="scroll-mt-44 py-10 sm:py-12 lg:scroll-mt-24">
          <TranslatorSandbox
            eyebrow={null}
            title="Translator Sandbox"
            description="Type Tagalog or English in Latin letters and watch it turn into Baybayin live, or paste Baybayin script to read it back in Latin letters. There is no language switch here — the sandbox handles both. Numbers, punctuation, symbols, line breaks and unsupported letters all stay intact. Nothing is saved — experiment freely."
          />
        </section>

        <section
          id="document-translator"
          className="scroll-mt-44 border-t border-dashed border-ink/15 py-10 sm:py-12 lg:scroll-mt-24"
        >
          <DocumentTranslator />
        </section>

        <section
          id="baybayin-font"
          className="scroll-mt-44 border-t border-dashed border-ink/15 py-10 sm:py-12 lg:scroll-mt-24"
        >
          <FontTool />
        </section>
      </div>
    </>
  )
}

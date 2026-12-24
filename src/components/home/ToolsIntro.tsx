import { ArrowRight, Download, FileText, Languages } from 'lucide-react'
import { Bb } from '../ui/BaybayinText'
import { ButtonLink } from '../ui/Button'
import { SectionHeading } from '../ui/SectionHeading'

const TOOLS = [
  {
    number: '01',
    icon: Languages,
    title: 'Translator Sandbox',
    body: 'Type Tagalog or English in Latin letters and watch it turn into Baybayin live, or paste Baybayin script to read it back. Numbers, punctuation and symbols stay intact.',
    sample: 'salamat',
  },
  {
    number: '02',
    icon: FileText,
    title: 'Document Translator',
    body: 'Upload a PDF, DOCX or legacy DOC file and convert its Latin text into Baybayin. Scanned PDFs are read with OCR, and converted documents can be downloaded.',
    sample: 'dokumento',
  },
  {
    number: '03',
    icon: Download,
    title: 'Baybayin Font',
    body: 'Download the Modern Baybayin font for Word, PowerPoint and Excel, plus a smart Latin-typing font that follows the abugida rules as you type.',
    sample: 'baybayin',
  },
]

export function ToolsIntro() {
  return (
    <section id="tools" className="relative scroll-mt-24 overflow-hidden border-y border-line bg-parchment-deep/70">
      <div aria-hidden="true" className="weave absolute inset-0 opacity-70" />

      <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Tools"
            title={
              <>
                Practical tools for <em className="italic text-gold-deep">Baybayin</em> every day
              </>
            }
            description="Three tools in one place: a live translator sandbox, a document translator that turns PDF and Word files into Baybayin, and downloadable fonts you can use in your own documents, presentations and spreadsheets."
          />
          <ButtonLink to="/tools" size="lg" variant="dark" className="self-start">
            Explore tools
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </ButtonLink>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {TOOLS.map((tool) => (
            <article
              key={tool.number}
              className="group flex flex-col rounded-3xl border-2 border-ink/10 bg-cream p-5 transition-all duration-200 hover:-translate-y-1 hover:border-ink hover:shadow-hard sm:p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-semibold italic text-gold-deep">{tool.number}</span>
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-parchment text-ink transition-colors group-hover:border-ink group-hover:bg-gold-pale">
                  <tool.icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-5 font-display text-[1.35rem] font-semibold leading-tight tracking-tight text-ink">
                {tool.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{tool.body}</p>
              <div className="mt-5 flex items-center justify-between border-t border-dashed border-ink/15 pt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">Free tool</span>
                <Bb latin={tool.sample} className="text-xl leading-none text-ink" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

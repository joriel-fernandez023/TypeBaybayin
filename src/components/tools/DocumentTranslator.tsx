import { useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileDown,
  FileText,
  FileUp,
  Loader2,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react'
import { encodeBaybayinPreserving } from '../../lib/baybayin'
import {
  buildConvertedDocx,
  buildConvertedPdf,
  buildHtmlDocument,
  buildTextBlob,
  convertedFileName,
  detectDocumentFormat,
  downloadBlob,
  extractDocumentText,
  type DocumentFormat,
  type ExtractedDocument,
  type ExtractProgress,
} from '../../lib/documentTranslator'
import { cn } from '../../lib/utils'

const FORMAT_LABELS: Record<DocumentFormat, string> = {
  pdf: 'PDF',
  docx: 'DOCX',
  doc: 'DOC',
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

type Status = 'idle' | 'working' | 'done' | 'error'

export function DocumentTranslator() {
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState<ExtractProgress | null>(null)
  const [extracted, setExtracted] = useState<ExtractedDocument | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [downloadBusy, setDownloadBusy] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const encoded = useMemo(
    () => (extracted ? encodeBaybayinPreserving(extracted.text) : null),
    [extracted],
  )

  async function processFile(nextFile: File) {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setFile(nextFile)
    setExtracted(null)
    setError(null)
    setCopied(false)
    setProgress({ stage: 'reading', message: 'Reading file…' })

    const format = detectDocumentFormat(nextFile.name)
    if (!format) {
      setStatus('error')
      setError('Unsupported file type. Please choose a PDF, DOCX or DOC file.')
      return
    }

    setStatus('working')
    try {
      const result = await extractDocumentText(nextFile, {
        signal: controller.signal,
        onProgress: (next) => setProgress(next),
      })
      if (controller.signal.aborted) return
      setExtracted(result)
      setProgress({ stage: 'done', message: 'Conversion complete.' })
      setStatus('done')
    } catch (caught) {
      if (controller.signal.aborted || (caught instanceof DOMException && caught.name === 'AbortError')) {
        setStatus('idle')
        setProgress(null)
        return
      }
      setStatus('error')
      setError(caught instanceof Error ? caught.message : 'Something went wrong while reading this file.')
    }
  }

  function cancel() {
    abortRef.current?.abort()
    abortRef.current = null
    setStatus('idle')
    setProgress(null)
  }

  function reset() {
    abortRef.current?.abort()
    abortRef.current = null
    setFile(null)
    setExtracted(null)
    setError(null)
    setStatus('idle')
    setProgress(null)
    setCopied(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleFiles(files: FileList | null) {
    const next = files?.[0]
    if (next) void processFile(next)
  }

  async function copyOutput() {
    if (!encoded?.text) return
    try {
      await navigator.clipboard.writeText(encoded.text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard access can be blocked; the text stays visible for manual copying.
    }
  }

  async function downloadConverted(kind: 'document' | 'txt' | 'html') {
    if (!extracted || !encoded || !file) return
    setDownloadBusy(kind)
    try {
      if (kind === 'txt') {
        downloadBlob(buildTextBlob(encoded.text), convertedFileName(file.name, 'txt'))
      } else if (kind === 'html') {
        const blob = await buildHtmlDocument(encoded.text, `${file.name} — Baybayin`)
        downloadBlob(blob, convertedFileName(file.name, 'html'))
      } else if (extracted.format === 'pdf') {
        const blob = await buildConvertedPdf(encoded.text)
        downloadBlob(blob, convertedFileName(file.name, 'pdf'))
      } else {
        const blob = await buildConvertedDocx(encoded.text)
        downloadBlob(blob, convertedFileName(file.name, 'docx'))
      }
    } catch {
      setError('The converted file could not be created. Please try again.')
    } finally {
      setDownloadBusy(null)
    }
  }

  const primaryDownloadLabel =
    extracted?.format === 'pdf' ? 'Download converted PDF' : 'Download converted DOCX'

  return (
    <div>
      <div className="max-w-3xl">
        <p className="eyebrow inline-flex items-center gap-2 text-gold-deep">
          <FileText className="h-4 w-4" aria-hidden="true" />
          Tool 02
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
          Document Translator
        </h2>
        <p className="mt-2 text-base leading-relaxed text-ink-soft">
          Upload a PDF, DOCX or legacy DOC file and turn its Latin text into Modern Baybayin. Text-based PDFs are read
          directly, scanned PDFs are read with OCR, and numbers, punctuation and symbols stay intact. Everything runs
          in your browser — your file never leaves this device.
        </p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-3xl border-2 border-ink/12 bg-cream p-5 sm:p-6">
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              handleFiles(event.dataTransfer.files)
            }}
            className={cn(
              'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors',
              dragging ? 'border-ink bg-gold-pale/60' : 'border-ink/20 bg-parchment/50',
            )}
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-cream text-gold-deep">
              <FileUp className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
              Drop a document here
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              PDF, DOCX or DOC · up to 40 MB · scanned PDFs use OCR
            </p>
            <input
              ref={inputRef}
              id="document-translator-file"
              type="file"
              accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
              className="sr-only"
              onChange={(event) => {
                handleFiles(event.target.files)
                event.target.value = ''
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={status === 'working'}
              className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-gold px-5 py-2.5 text-sm font-bold text-ink shadow-[2px_2px_0_0_var(--color-ink)] transition-all hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_var(--color-ink)] disabled:pointer-events-none disabled:opacity-40"
            >
              <FileUp className="h-4 w-4" aria-hidden="true" />
              Choose file
            </button>
          </div>

          {file && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-parchment/50 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-cream text-ink">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{file.name}</p>
                  <p className="text-xs text-ink-muted">
                    {formatBytes(file.size)}
                    {detectDocumentFormat(file.name) ? ` · ${FORMAT_LABELS[detectDocumentFormat(file.name)!]}` : ''}
                  </p>
                </div>
              </div>
              {status === 'working' ? (
                <button
                  type="button"
                  onClick={cancel}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-ink/15 bg-cream px-3 py-1.5 text-xs font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Cancel
                </button>
              ) : (
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Remove file"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-cream text-ink-soft transition-colors hover:border-ink hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {status === 'working' && progress && (
            <div className="mt-4 rounded-2xl border border-line bg-parchment/50 p-4" role="status">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <Loader2 className="h-4 w-4 animate-spin text-gold-deep" aria-hidden="true" />
                {progress.message}
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-gold transition-[width] duration-300"
                  style={{ width: `${Math.max(4, progress.percent ?? 8)}%` }}
                />
              </div>
              {progress.stage === 'ocr' && (
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  OCR can take a little while for longer scans. Keep this tab open while pages are read.
                </p>
              )}
            </div>
          )}

          {status === 'error' && error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-2xl border-2 border-clay/25 bg-clay-pale/80 p-4 text-sm leading-relaxed text-clay-deep"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {status === 'done' && extracted && (
            <div className="mt-4 space-y-3">
              {extracted.warnings.map((warning) => (
                <p
                  key={warning}
                  className="flex items-start gap-2 rounded-2xl border border-gold-deep/20 bg-gold-pale/60 p-3.5 text-xs leading-relaxed text-ink-soft"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                  {warning}
                </p>
              ))}
              {encoded && encoded.unsupported.length > 0 && (
                <p className="rounded-2xl border border-gold-deep/20 bg-gold-pale/60 p-3.5 text-xs leading-relaxed text-ink-soft">
                  The chart has no glyph for{' '}
                  <span className="font-bold uppercase text-ink">{encoded.unsupported.join(', ')}</span>. Those letters
                  were kept as typed so nothing is lost.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void downloadConverted('document')}
                  disabled={downloadBusy !== null}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-ink px-4 py-2.5 text-sm font-bold text-cream transition-colors hover:border-teal-deep hover:bg-teal-deep disabled:opacity-50"
                >
                  {downloadBusy === 'document' ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                  )}
                  {primaryDownloadLabel}
                </button>
                <button
                  type="button"
                  onClick={() => void downloadConverted('txt')}
                  disabled={downloadBusy !== null}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 bg-cream px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:border-ink disabled:opacity-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  .txt
                </button>
                <button
                  type="button"
                  onClick={() => void downloadConverted('html')}
                  disabled={downloadBusy !== null}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 bg-cream px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:border-ink disabled:opacity-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  .html
                </button>
              </div>
              <p className="text-xs leading-relaxed text-ink-muted">
                Converted documents keep paragraphs and line breaks, not the original images or exact styling. The PDF
                embeds the Baybayin font; the DOCX uses Modern Baybayin, so install the font to see the glyphs in Word.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-3xl border-2 border-ink bg-ink p-5 text-cream shadow-hard-gold sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="eyebrow text-[0.64rem] text-gold-light">Baybayin · output</span>
            <button
              type="button"
              onClick={() => void copyOutput()}
              disabled={!encoded?.text}
              className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 px-3 py-1.5 text-xs font-bold text-cream/85 transition-colors hover:border-gold-light hover:text-gold-light disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="mt-3 flex min-h-[16rem] flex-1 items-start justify-center overflow-auto rounded-2xl border border-cream/10 bg-cream/[0.045] px-4 py-5">
            {encoded?.text ? (
              <p className="bb bb-wrap w-full whitespace-pre-wrap break-words text-left text-[1.55rem] leading-[2] text-gold-light sm:text-[1.8rem]">
                {encoded.text}
              </p>
            ) : (
              <p className="my-auto max-w-xs text-center text-sm leading-relaxed text-cream/45">
                {status === 'working'
                  ? 'Reading your document and preparing the Baybayin output…'
                  : 'Upload a PDF, DOCX or DOC file and its Baybayin translation will appear here.'}
              </p>
            )}
          </div>

          {extracted && (
            <div className="mt-4">
              <p className="eyebrow text-[0.64rem] text-gold-light">Latin source</p>
              <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-cream/10 bg-cream/[0.045] px-4 py-3 font-sans text-xs leading-relaxed text-cream/70">
                {extracted.text}
              </pre>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 inline-flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
        Files are processed locally in your browser. Nothing is uploaded, stored or sent anywhere.
      </p>
    </div>
  )
}

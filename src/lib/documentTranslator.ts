import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import modernBaybayinFontUrl from '../assets/ModernBaybayin.ttf?url'

export type DocumentFormat = 'pdf' | 'docx' | 'doc'

export interface ExtractProgress {
  stage: 'reading' | 'extracting' | 'ocr' | 'done'
  message: string
  page?: number
  totalPages?: number
  percent?: number
}

export interface ExtractedDocument {
  text: string
  format: DocumentFormat
  usedOcr: boolean
  pages?: number
  warnings: string[]
}

export interface ExtractOptions {
  onProgress?: (progress: ExtractProgress) => void
  signal?: AbortSignal
}

export function detectDocumentFormat(fileName: string): DocumentFormat | null {
  const lower = fileName.toLowerCase()
  if (lower.endsWith('.pdf')) return 'pdf'
  if (lower.endsWith('.docx')) return 'docx'
  if (lower.endsWith('.doc')) return 'doc'
  return null
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException('Conversion cancelled.', 'AbortError')
}

function normalizeExtractedText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/* ---------------------------------- PDF ---------------------------------- */

interface PdfTextItemLike {
  str: string
  transform: number[]
  width: number
  height: number
  hasEOL?: boolean
}

function pdfItemsToLines(items: unknown[]): string[] {
  const textItems = items.filter(
    (item): item is PdfTextItemLike =>
      typeof item === 'object' &&
      item !== null &&
      'str' in item &&
      typeof (item as PdfTextItemLike).str === 'string' &&
      (item as PdfTextItemLike).str.length > 0,
  )
  if (textItems.length === 0) return []

  const rows: { y: number; items: PdfTextItemLike[] }[] = []
  for (const item of textItems) {
    const y = item.transform[5] ?? 0
    const tolerance = Math.max(2, (item.height || 10) * 0.45)
    const row = rows.find((candidate) => Math.abs(candidate.y - y) <= tolerance)
    if (row) row.items.push(item)
    else rows.push({ y, items: [item] })
  }
  rows.sort((a, b) => b.y - a.y)

  const lines: string[] = []
  for (const row of rows) {
    row.items.sort((a, b) => (a.transform[4] ?? 0) - (b.transform[4] ?? 0))
    let line = ''
    let previousEnd: number | null = null
    for (const item of row.items) {
      const x = item.transform[4] ?? 0
      if (previousEnd !== null) {
        const gap = x - previousEnd
        const spaceThreshold = Math.max(1, (item.height || 10) * 0.18)
        if (gap > spaceThreshold && !line.endsWith(' ') && !item.str.startsWith(' ')) line += ' '
      }
      line += item.str
      previousEnd = x + (item.width || 0)
    }
    const cleaned = line.replace(/\s+$/g, '')
    if (cleaned.trim().length > 0) lines.push(cleaned)
  }
  return lines
}

async function extractPdfTextLayer(
  pdf: { numPages: number; getPage: (page: number) => Promise<unknown> },
  options: ExtractOptions,
): Promise<string[]> {
  const pages: string[] = []
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    throwIfAborted(options.signal)
    options.onProgress?.({
      stage: 'extracting',
      message: `Reading page ${pageNumber} of ${pdf.numPages}`,
      page: pageNumber,
      totalPages: pdf.numPages,
      percent: Math.round(((pageNumber - 1) / Math.max(1, pdf.numPages)) * 100),
    })
    const page = (await pdf.getPage(pageNumber)) as {
      getTextContent: () => Promise<{ items: unknown[] }>
    }
    const content = await page.getTextContent()
    pages.push(pdfItemsToLines(content.items).join('\n'))
  }
  return pages
}

async function ocrPdfPages(
  pdf: { numPages: number; getPage: (page: number) => Promise<unknown> },
  options: ExtractOptions,
): Promise<string[]> {
  const tesseract = await import('tesseract.js')
  const createWorker = tesseract.createWorker ?? tesseract.default?.createWorker
  if (!createWorker) throw new Error('OCR engine could not be loaded.')

  let activePage = 1
  const baseUrl = import.meta.env.BASE_URL
  const workerOptions = {
    workerPath: `${baseUrl}tesseract/worker.min.js`,
    corePath: `${baseUrl}tesseract/tesseract-core-lstm.wasm.js`,
    langPath: `${baseUrl}tessdata`,
    logger: (message: { status?: string; progress?: number }) => {
      if (message.status === 'recognizing text' && typeof message.progress === 'number') {
        options.onProgress?.({
          stage: 'ocr',
          message: `Running OCR on page ${activePage} of ${pdf.numPages}…`,
          page: activePage,
          totalPages: pdf.numPages,
          percent: Math.round(((activePage - 1 + message.progress) / Math.max(1, pdf.numPages)) * 100),
        })
      }
    },
  }

  let worker: Awaited<ReturnType<typeof createWorker>>
  try {
    worker = await createWorker(['eng', 'tgl'], 1, workerOptions)
  } catch {
    worker = await createWorker('eng', 1, workerOptions)
  }

  try {
    const pages: string[] = []
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      throwIfAborted(options.signal)
      const page = (await pdf.getPage(pageNumber)) as {
        getViewport: (params: { scale: number }) => { width: number; height: number }
        render: (params: Record<string, unknown>) => { promise: Promise<void> }
      }
      const viewport = page.getViewport({ scale: 2 })
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.ceil(viewport.width))
      canvas.height = Math.max(1, Math.ceil(viewport.height))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas is not available for OCR.')
      await page.render({ canvasContext: context, viewport, canvas }).promise
      throwIfAborted(options.signal)

      activePage = pageNumber
      options.onProgress?.({
        stage: 'ocr',
        message: `Running OCR on page ${pageNumber} of ${pdf.numPages}…`,
        page: pageNumber,
        totalPages: pdf.numPages,
        percent: Math.round(((pageNumber - 1) / Math.max(1, pdf.numPages)) * 100),
      })
      const result = await worker.recognize(canvas)
      pages.push(result.data.text.trim())
    }
    return pages
  } finally {
    await worker.terminate().catch(() => undefined)
  }
}

async function extractPdf(file: File, options: ExtractOptions): Promise<ExtractedDocument> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
  const data = new Uint8Array(await file.arrayBuffer())
  const loadingTask = pdfjs.getDocument({ data })
  let pdf: Awaited<typeof loadingTask.promise>
  try {
    pdf = await loadingTask.promise
  } catch (error) {
    await loadingTask.destroy().catch(() => undefined)
    const message = error instanceof Error ? error.message : ''
    if (/password/i.test(message)) {
      throw new Error('This PDF is password-protected. Remove the password and try again.', { cause: error })
    }
    throw new Error('This PDF could not be opened. It may be damaged or not a valid PDF file.', { cause: error })
  }

  try {
    const warnings: string[] = []
    const textPages = await extractPdfTextLayer(pdf, options)
    const textLayer = normalizeExtractedText(textPages.join('\n\n'))
    const meaningfulLength = textLayer.replace(/\s/g, '').length

    if (meaningfulLength >= 10) {
      return { text: textLayer, format: 'pdf', usedOcr: false, pages: pdf.numPages, warnings }
    }

    options.onProgress?.({
      stage: 'ocr',
      message: 'No text layer found — running OCR on the scanned pages…',
      page: 1,
      totalPages: pdf.numPages,
      percent: 0,
    })
    const ocrPages = await ocrPdfPages(pdf, options)
    const ocrText = normalizeExtractedText(ocrPages.join('\n\n'))
    if (!ocrText) {
      throw new Error(
        'No readable text was found in this PDF, even with OCR. Try a clearer scan or a PDF with selectable text.',
      )
    }
    warnings.push('This PDF had no text layer, so OCR was used. Check names, numbers and punctuation for accuracy.')
    return { text: ocrText, format: 'pdf', usedOcr: true, pages: pdf.numPages, warnings }
  } finally {
    await loadingTask.destroy().catch(() => undefined)
  }
}

/* --------------------------------- DOCX ---------------------------------- */

async function extractDocx(file: File, options: ExtractOptions): Promise<ExtractedDocument> {
  options.onProgress?.({ stage: 'extracting', message: 'Reading Word document…' })
  const mammothModule = await import('mammoth')
  const mammoth = (mammothModule as unknown as { default?: typeof mammothModule }).default ?? mammothModule
  const arrayBuffer = await file.arrayBuffer()
  let result: { value: string }
  try {
    result = await mammoth.extractRawText({ arrayBuffer })
  } catch (error) {
    throw new Error(
      'This DOCX file could not be read. It may be password-protected or damaged — try re-saving it as a fresh DOCX or PDF.',
      { cause: error },
    )
  }
  const text = normalizeExtractedText(result.value)
  if (!text) throw new Error('No readable text was found in this DOCX file.')
  return { text, format: 'docx', usedOcr: false, warnings: [] }
}

/* ------------------------------ Legacy DOC ------------------------------- */

interface MsDocBlockLike {
  type: string
  text?: string
  rows?: { cells?: { blocks?: MsDocBlockLike[]; paragraphs?: MsDocBlockLike[] }[] }[]
}

function msDocBlocksToLines(blocks: MsDocBlockLike[] | undefined): string[] {
  if (!blocks) return []
  const lines: string[] = []
  for (const block of blocks) {
    if (block.type === 'paragraph') {
      lines.push(block.text ?? '')
    } else if (block.type === 'table' && block.rows) {
      for (const row of block.rows) {
        const cells = (row.cells ?? []).map((cell) => {
          const cellBlocks = cell.blocks ?? cell.paragraphs ?? []
          return msDocBlocksToLines(cellBlocks).join(' ').replace(/\s+/g, ' ').trim()
        })
        lines.push(cells.join('\t'))
      }
    }
  }
  return lines
}

async function extractDoc(file: File, options: ExtractOptions): Promise<ExtractedDocument> {
  options.onProgress?.({ stage: 'extracting', message: 'Reading legacy Word document…' })
  const { parseMsDoc } = await import('@file-viewer/doc')
  const buffer = await file.arrayBuffer()
  let parsed: { blocks?: MsDocBlockLike[] }
  try {
    parsed = parseMsDoc(new Uint8Array(buffer)) as unknown as { blocks?: MsDocBlockLike[] }
  } catch {
    throw new Error(
      'This legacy .doc file could not be read. It may be password-protected or damaged — try saving it as .docx or PDF.',
    )
  }
  const text = normalizeExtractedText(msDocBlocksToLines(parsed.blocks).join('\n'))
  if (!text) throw new Error('No readable text was found in this .doc file.')
  return { text, format: 'doc', usedOcr: false, warnings: [] }
}

/* ------------------------------- Entry point ------------------------------ */

export async function extractDocumentText(file: File, options: ExtractOptions = {}): Promise<ExtractedDocument> {
  const format = detectDocumentFormat(file.name)
  if (!format) {
    throw new Error('Unsupported file type. Please choose a PDF, DOCX or DOC file.')
  }
  if (file.size === 0) throw new Error('This file is empty.')
  if (file.size > 40 * 1024 * 1024) {
    throw new Error('This file is larger than 40 MB. Please choose a smaller document.')
  }
  options.onProgress?.({ stage: 'reading', message: 'Reading file…' })
  if (format === 'pdf') return extractPdf(file, options)
  if (format === 'docx') return extractDocx(file, options)
  return extractDoc(file, options)
}

/* --------------------------- Converted downloads -------------------------- */

export async function buildConvertedDocx(text: string): Promise<Blob> {
  const { Document, Packer, Paragraph, TextRun } = await import('docx')
  const lines = text.split(/\r?\n/)
  const children = lines.map(
    (line) =>
      new Paragraph({
        spacing: { after: 120 },
        children: line
          ? [new TextRun({ text: line, font: 'Modern Baybayin', size: 24 })]
          : [],
      }),
  )
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Modern Baybayin', size: 24 },
        },
      },
    },
    sections: [{ properties: {}, children }],
  })
  return Packer.toBlob(doc)
}

function wrapPdfLine(
  line: string,
  font: { widthOfTextAtSize: (text: string, size: number) => number },
  fontSize: number,
  maxWidth: number,
): string[] {
  if (!line) return ['']
  const words = line.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  const pushWord = (word: string) => {
    const candidate = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate
      return
    }
    if (current) {
      lines.push(current)
      current = ''
    }
    if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
      current = word
      return
    }
    let chunk = ''
    for (const ch of Array.from(word)) {
      const next = chunk + ch
      if (chunk && font.widthOfTextAtSize(next, fontSize) > maxWidth) {
        lines.push(chunk)
        chunk = ch
      } else {
        chunk = next
      }
    }
    current = chunk
  }
  for (const word of words) pushWord(word)
  if (current) lines.push(current)
  return lines.length > 0 ? lines : ['']
}

export async function buildConvertedPdf(text: string): Promise<Blob> {
  const [{ PDFDocument, rgb }, fontkitModule] = await Promise.all([import('pdf-lib'), import('@pdf-lib/fontkit')])
  const fontkit = (fontkitModule as unknown as { default?: unknown }).default ?? fontkitModule
  const pdfDoc = await PDFDocument.create()
  pdfDoc.registerFontkit(fontkit as Parameters<typeof pdfDoc.registerFontkit>[0])
  const fontBytes = await (await fetch(modernBaybayinFontUrl)).arrayBuffer()
  const font = await pdfDoc.embedFont(fontBytes, { subset: true })
  const supported = new Set(font.getCharacterSet())
  const safeText = Array.from(text)
    .map((ch) => (ch === '\n' || ch === '\t' || supported.has(ch.codePointAt(0) ?? 0) ? ch : '?'))
    .join('')

  const pageWidth = 595.28
  const pageHeight = 841.89
  const margin = 56
  const fontSize = 14
  const lineHeight = 24
  const maxWidth = pageWidth - margin * 2
  const lines: string[] = []
  for (const paragraph of safeText.split(/\r?\n/)) {
    const normalized = paragraph.replace(/\t/g, '    ')
    lines.push(...wrapPdfLine(normalized, font, fontSize, maxWidth))
  }

  let page = pdfDoc.addPage([pageWidth, pageHeight])
  let y = pageHeight - margin
  for (const line of lines) {
    if (y < margin + lineHeight) {
      page = pdfDoc.addPage([pageWidth, pageHeight])
      y = pageHeight - margin
    }
    if (line) {
      page.drawText(line, {
        x: margin,
        y,
        size: fontSize,
        font,
        color: rgb(0.13, 0.11, 0.08),
      })
    }
    y -= lineHeight
  }
  const bytes = await pdfDoc.save()
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

export function buildTextBlob(text: string): Blob {
  return new Blob([text], { type: 'text/plain;charset=utf-8' })
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

export async function buildHtmlDocument(text: string, title: string): Promise<Blob> {
  const fontBytes = await (await fetch(modernBaybayinFontUrl)).arrayBuffer()
  const fontBase64 = arrayBufferToBase64(fontBytes)
  const html = `<!doctype html>
<html lang="tl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
@font-face { font-family: "Modern Baybayin"; src: url(data:font/ttf;base64,${fontBase64}) format("truetype"); font-weight: 400; font-style: normal; }
body { margin: 0; padding: 40px; background: #f5eedd; color: #221b15; }
main { max-width: 820px; margin: 0 auto; background: #fcf8ef; border: 2px solid #221b15; border-radius: 24px; padding: 32px; }
pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font-family: "Modern Baybayin", "Noto Sans Tagalog", sans-serif; font-size: 20px; line-height: 1.9; }
</style>
</head>
<body>
<main><pre>${escapeHtml(text)}</pre></main>
</body>
</html>`
  return new Blob([html], { type: 'text/html;charset=utf-8' })
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function convertedFileName(originalName: string, extension: string): string {
  const base = originalName.replace(/\.[^.]+$/, '') || 'document'
  return `${base}-baybayin.${extension}`
}

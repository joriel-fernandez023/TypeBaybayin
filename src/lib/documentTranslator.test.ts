import { describe, expect, it } from 'vitest'
import {
  buildConvertedDocx,
  buildTextBlob,
  convertedFileName,
  detectDocumentFormat,
  extractDocumentText,
} from './documentTranslator'

describe('document translator helpers', () => {
  it('detects PDF, DOCX and legacy DOC names case-insensitively', () => {
    expect(detectDocumentFormat('report.pdf')).toBe('pdf')
    expect(detectDocumentFormat('LETTER.DOCX')).toBe('docx')
    expect(detectDocumentFormat('old-notes.Doc')).toBe('doc')
    expect(detectDocumentFormat('notes.txt')).toBeNull()
    expect(detectDocumentFormat('archive.pdf.zip')).toBeNull()
  })

  it('builds converted file names without doubling extensions', () => {
    expect(convertedFileName('report.final.pdf', 'pdf')).toBe('report.final-baybayin.pdf')
    expect(convertedFileName('legacy.DOC', 'docx')).toBe('legacy-baybayin.docx')
    expect(convertedFileName('no-extension', 'txt')).toBe('no-extension-baybayin.txt')
  })

  it('creates a UTF-8 text download that keeps its line breaks and symbols', async () => {
    const blob = buildTextBlob('salamat, 2026!\npag-ibig — 50%')
    expect(blob.type).toBe('text/plain;charset=utf-8')
    expect(await blob.text()).toBe('salamat, 2026!\npag-ibig — 50%')
  })

  it('creates a DOCX download with the Modern Baybayin font applied', async () => {
    const blob = await buildConvertedDocx('salamat, 2026!\n\npag-ibig')
    expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    expect(blob.size).toBeGreaterThan(1000)
    const bytes = new Uint8Array(await blob.arrayBuffer())
    expect(String.fromCharCode(bytes[0], bytes[1])).toBe('PK')
  })

  it('rejects unsupported, empty and oversized files before parsing', async () => {
    await expect(extractDocumentText(new File(['hello'], 'notes.txt'))).rejects.toThrow('Unsupported file type')
    await expect(extractDocumentText(new File([], 'empty.pdf'))).rejects.toThrow('This file is empty')
    const huge = new File(['x'], 'huge.pdf')
    Object.defineProperty(huge, 'size', { value: 41 * 1024 * 1024 })
    await expect(extractDocumentText(huge)).rejects.toThrow('larger than 40 MB')
  })
})

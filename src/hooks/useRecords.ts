import { useEffect, useState } from 'react'
import { loadRecords, RECORDS_EVENT, type RecordBook } from '../lib/records'

/** Live view of the local record book; updates when records change in this tab or another. */
export function useRecords(): RecordBook {
  const [book, setBook] = useState<RecordBook>(() => loadRecords())

  useEffect(() => {
    const sync = () => setBook(loadRecords())
    window.addEventListener(RECORDS_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(RECORDS_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return book
}

import { useEffect, useRef, useState } from 'react'
import { getApiErrorDetails } from '../utils/apiError'
import {
  exportNotes,
  getImportStatus,
  importNotes,
} from '../services/batchService'

/*
 * Project: Fundoo Notes Frontend
 * Module: Excel Tools
 * Author: Hemang
 * Date: 29-11-2026
 * Description: Uploads XLSX notes, tracks the batch job, and downloads an Excel export.
 */

const MAX_IMPORT_BYTES = 1_048_576
const TERMINAL_STATUSES = new Set(['COMPLETED', 'FAILED', 'STOPPED', 'ABANDONED'])

function ExcelTools({ onImported }) {
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [executionId, setExecutionId] = useState(null)
  const [polling, setPolling] = useState(false)
  const onImportedRef = useRef(onImported)

  useEffect(() => {
    onImportedRef.current = onImported
  }, [onImported])

  useEffect(() => {
    if (executionId === null || !polling) return undefined

    let active = true
    let timer = null

    const pollStatus = async () => {
      try {
        const response = await getImportStatus(executionId)
        if (!active) return

        const status = response.data?.status || 'UNKNOWN'
        setMessage(`Excel import status: ${status}`)

        if (TERMINAL_STATUSES.has(status)) {
          setPolling(false)
          if (status === 'COMPLETED') {
            Promise.resolve(onImportedRef.current?.()).catch(() => {})
          }
          return
        }

        timer = window.setTimeout(pollStatus, 2000)
      } catch (requestError) {
        if (!active) return
        setPolling(false)
        setError(getApiErrorDetails(requestError).message)
      }
    }

    pollStatus()

    return () => {
      active = false
      if (timer !== null) window.clearTimeout(timer)
    }
  }, [executionId, polling])

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null
    setMessage('')
    setError('')
    setExecutionId(null)
    setPolling(false)

    if (!selected) {
      setFile(null)
      return
    }

    if (!selected.name.toLowerCase().endsWith('.xlsx')) {
      setFile(null)
      setError('Only .xlsx files are supported')
      event.target.value = ''
      return
    }

    if (selected.size > MAX_IMPORT_BYTES) {
      setFile(null)
      setError('Excel files must not exceed 1 MiB')
      event.target.value = ''
      return
    }

    setFile(selected)
  }

  const handleImport = async () => {
    if (!file || busy) return

    setBusy('import')
    setMessage('')
    setError('')

    try {
      const response = await importNotes(file)
      const nextExecutionId = response.data?.jobExecutionId
      setExecutionId(nextExecutionId ?? null)
      setMessage(response.data?.message || 'Excel import job started')
      setPolling(nextExecutionId !== undefined)
    } catch (requestError) {
      setError(getApiErrorDetails(requestError).message)
    } finally {
      setBusy('')
    }
  }

  const handleExport = async () => {
    if (busy) return

    setBusy('export')
    setMessage('')
    setError('')

    try {
      const response = await exportNotes()
      const blob = response.data instanceof Blob
        ? response.data
        : new Blob([response.data])
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'fundoo-notes.xlsx'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      setMessage('Excel export downloaded')
    } catch (requestError) {
      setError(getApiErrorDetails(requestError).message)
    } finally {
      setBusy('')
    }
  }

  return (
    <section className="excel-tools" aria-label="Excel import and export">
      <div className="excel-tools-actions">
        <label htmlFor="excel-file">Excel file</label>
        <input
          id="excel-file"
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={handleFileChange}
          disabled={Boolean(busy)}
        />
        <button
          type="button"
          className="excel-import-button"
          onClick={handleImport}
          disabled={!file || Boolean(busy)}
        >
          {busy === 'import' ? 'Importing...' : 'Import notes'}
        </button>
        <button
          type="button"
          className="excel-export-button"
          onClick={handleExport}
          disabled={Boolean(busy)}
        >
          {busy === 'export' ? 'Exporting...' : 'Export to Excel'}
        </button>
      </div>

      <p className="excel-help">Use .xlsx files up to 1 MiB. Import runs in the background.</p>

      {executionId !== null && (
        <p className="excel-job-id">Import job #{executionId}{polling ? ' — checking status' : ''}</p>
      )}
      {message && <p className="excel-status" role="status">{message}</p>}
      {error && <p className="excel-error" role="alert">{error}</p>}
    </section>
  )
}

export default ExcelTools

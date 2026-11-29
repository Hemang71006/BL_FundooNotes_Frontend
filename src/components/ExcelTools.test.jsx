import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ExcelTools from './ExcelTools'
import {
  exportNotes,
  getImportStatus,
  importNotes,
} from '../services/batchService'

vi.mock('../services/batchService', () => ({
  exportNotes: vi.fn(),
  getImportStatus: vi.fn(),
  importNotes: vi.fn(),
}))

function selectFile(file) {
  fireEvent.change(screen.getByLabelText('Excel file'), {
    target: { files: [file] },
  })
}

describe('ExcelTools', () => {
  beforeEach(() => {
    importNotes.mockReset()
    getImportStatus.mockReset()
    exportNotes.mockReset()
    URL.createObjectURL = vi.fn(() => 'blob:mock')
    URL.revokeObjectURL = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  })

  it('rejects unsupported files before calling the backend', () => {
    render(<ExcelTools />)

    selectFile(new File(['plain'], 'notes.txt', { type: 'text/plain' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Only .xlsx files are supported')
    expect(importNotes).not.toHaveBeenCalled()
  })

  it('rejects files larger than the backend limit', () => {
    render(<ExcelTools />)

    selectFile(new File([new Uint8Array(1_048_577)], 'large.xlsx'))

    expect(screen.getByRole('alert')).toHaveTextContent('Excel files must not exceed 1 MiB')
    expect(importNotes).not.toHaveBeenCalled()
  })

  it('tracks an import job and refreshes notes when it completes', async () => {
    const onImported = vi.fn()
    importNotes.mockResolvedValueOnce({
      data: { message: 'Excel import job started', jobExecutionId: 7 },
    })
    getImportStatus.mockResolvedValueOnce({ data: { status: 'COMPLETED' } })

    render(<ExcelTools onImported={onImported} />)
    selectFile(new File(['workbook'], 'notes.xlsx'))
    fireEvent.click(screen.getByRole('button', { name: 'Import notes' }))

    expect(await screen.findByText('Excel import status: COMPLETED')).toBeInTheDocument()
    expect(getImportStatus).toHaveBeenCalledWith(7)
    expect(onImported).toHaveBeenCalledTimes(1)
  })

  it('downloads the exported workbook', async () => {
    exportNotes.mockResolvedValueOnce({
      data: new Blob(['workbook']),
    })

    render(<ExcelTools />)
    fireEvent.click(screen.getByRole('button', { name: 'Export to Excel' }))

    expect(await screen.findByText('Excel export downloaded')).toBeInTheDocument()
    expect(exportNotes).toHaveBeenCalledTimes(1)
    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob))
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock')
  })
})

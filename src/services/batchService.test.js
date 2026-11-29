import { beforeEach, describe, expect, it, vi } from 'vitest'
import apiClient from './apiClient'
import {
  exportNotes,
  getImportStatus,
  importNotes,
} from './batchService'

vi.mock('./apiClient', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}))

describe('batchService', () => {
  beforeEach(() => {
    apiClient.post.mockReset()
    apiClient.get.mockReset()
  })

  it('posts the selected workbook as multipart form data', () => {
    const file = new File(['workbook'], 'notes.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })

    importNotes(file)

    expect(apiClient.post).toHaveBeenCalledWith(
      '/batch/import',
      expect.any(FormData),
      { headers: { 'Content-Type': undefined } },
    )

    const formData = apiClient.post.mock.calls[0][1]
    expect(formData.get('file')).toBe(file)
  })

  it('requests job status and export as a blob', () => {
    getImportStatus(12)
    exportNotes()

    expect(apiClient.get).toHaveBeenNthCalledWith(1, '/batch/status/12')
    expect(apiClient.get).toHaveBeenNthCalledWith(2, '/batch/export', {
      responseType: 'blob',
    })
  })
})

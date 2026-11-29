import apiClient from './apiClient'

/*
 * Project: Fundoo Notes Frontend
 * Module: Batch Service
 * Author: Hemang
 * Date: 29-11-2026
 * Description: Provides owner-scoped Excel import, status and export API operations.
 */

export function importNotes(file) {
  const formData = new FormData()
  formData.append('file', file)

  // Let the browser set the multipart boundary instead of forcing the
  // application/json header configured for the shared API client.
  return apiClient.post('/batch/import', formData, {
    headers: { 'Content-Type': undefined },
  })
}

export function getImportStatus(executionId) {
  return apiClient.get(`/batch/status/${executionId}`)
}

export function exportNotes() {
  return apiClient.get('/batch/export', { responseType: 'blob' })
}

import { useEffect, useRef, useState } from 'react'
import NoteList from '../components/NoteList'
import Sidebar from '../components/Sidebar'
import NoteEditor from '../components/NoteEditor'
import NoteModal from '../components/NoteModal'
import LabelManager from '../components/LabelManager'
import ExcelTools from '../components/ExcelTools'
import RemindersPage from './RemindersPage'
import {
  archiveNote,
  createNote,
  deleteNote,
  getAllNotes,
  pinNote,
  restoreNote,
  searchNotes,
  trashNote,
  unarchiveNote,
  unpinNote,
} from '../services/noteService'
import {
  assignLabelToNote,
  createLabel,
  deleteLabel,
  getLabels,
  removeLabelFromNote,
  updateLabel,
} from '../services/labelService'
import { getApiErrorDetails } from '../utils/apiError'

function fetchNotesForView(view, selectedLabel, keyword = '') {
  // The unfiltered Notes dashboard uses the repaired Redis-backed list endpoint.
  // Keyword, status and label filters remain on the dedicated search endpoint.
  if (view === 'Notes' && !keyword && !selectedLabel) {
    return getAllNotes()
  }

  const status = view === 'Pinned'
    ? 'PINNED'
    : view === 'Archive'
      ? 'ARCHIVED'
      : view === 'Trash'
        ? 'TRASHED'
        : 'ACTIVE'

  return searchNotes(keyword, status, selectedLabel?.id)
}

/*
 * Project: Fundoo Notes Frontend
 * Module: Dashboard Page
 * Author: Hemang
 * Date: 24-11-2026
 * Description: Fetches and displays the authenticated user's active notes.
 */

function DashboardPage({ searchQuery = '', onClearSearch }) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [creating, setCreating] = useState(false)
  const [savingNote, setSavingNote] = useState(false)
  const [openNoteId, setOpenNoteId] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [activeView, setActiveView] = useState('Notes')
  const [selectedLabel, setSelectedLabel] = useState(null)
  const [labels, setLabels] = useState([])
  const [labelsLoading, setLabelsLoading] = useState(true)
  const [labelsError, setLabelsError] = useState('')
  const [labelsRetryKey, setLabelsRetryKey] = useState(0)
  const [managingLabels, setManagingLabels] = useState(false)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [remindersRefreshKey, setRemindersRefreshKey] = useState(0)
  const notesRequestRef = useRef(0)
  const labelsRequestRef = useRef(0)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery.trim()), searchQuery ? 300 : 0)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const clearSearchState = () => {
    onClearSearch?.()
    setDebouncedSearch('')
    setSuccessMessage('')
    setError('')
  }

  const clearFilters = () => {
    clearSearchState()
    setSelectedLabel(null)
    setActiveView('Notes')
  }

  useEffect(() => {
    let cancelled = false
    const requestVersion = ++notesRequestRef.current

    async function fetchNotes() {
      setLoading(true)
      setError('')

      try {
        const response = await fetchNotesForView(activeView, selectedLabel, debouncedSearch)
        if (!Array.isArray(response.data)) {
          throw new Error('The backend returned an unexpected notes response.')
        }
        if (!cancelled && requestVersion === notesRequestRef.current) {
          setNotes(response.data)
        }
      } catch (requestError) {
        if (!cancelled && requestVersion === notesRequestRef.current) {
          setError(getApiErrorDetails(requestError).message)
        }
      } finally {
        if (!cancelled && requestVersion === notesRequestRef.current) setLoading(false)
      }
    }

    fetchNotes()

    return () => {
      cancelled = true
    }
  }, [activeView, retryKey, selectedLabel, debouncedSearch])

  useEffect(() => {
    let cancelled = false
    const requestVersion = ++labelsRequestRef.current

    async function fetchLabels() {
      setLabelsLoading(true)
      setLabelsError('')

      try {
        const response = await getLabels()
        if (!Array.isArray(response.data)) {
          throw new Error('The backend returned an unexpected labels response.')
        }
        if (!cancelled && requestVersion === labelsRequestRef.current) {
          setLabels(response.data)
        }
      } catch (requestError) {
        if (!cancelled && requestVersion === labelsRequestRef.current) {
          setLabelsError(getApiErrorDetails(requestError).message)
        }
      } finally {
        if (!cancelled && requestVersion === labelsRequestRef.current) setLabelsLoading(false)
      }
    }

    fetchLabels()

    return () => {
      cancelled = true
    }
  }, [labelsRetryKey])

  useEffect(() => {
    if (!creating) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !savingNote) setCreating(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [creating, savingNote])

  const handleRetry = () => {
    if (!loading) setRetryKey((current) => current + 1)
  }

  const handleRetryLabels = () => {
    if (!labelsLoading) setLabelsRetryKey((current) => current + 1)
  }

  const refreshLabels = async () => {
    const requestVersion = ++labelsRequestRef.current
    setLabelsLoading(true)
    setLabelsError('')

    try {
      const response = await getLabels()
      if (requestVersion !== labelsRequestRef.current) return false

      if (!Array.isArray(response.data)) {
        throw new Error('The backend returned an unexpected labels response.')
      }

      const nextLabels = response.data
      setLabels(nextLabels)
      if (selectedLabel) {
        const refreshedLabel = nextLabels.find((label) => label.id === selectedLabel.id)
        if (refreshedLabel) {
          if (refreshedLabel.name !== selectedLabel.name) setSelectedLabel(refreshedLabel)
        } else {
          setSelectedLabel(null)
          setActiveView((view) => view === 'Label' ? 'Notes' : view)
        }
      }
      return true
    } catch (requestError) {
      if (requestVersion === labelsRequestRef.current) {
        setLabelsError(getApiErrorDetails(requestError).message)
      }
      return false
    } finally {
      if (requestVersion === labelsRequestRef.current) setLabelsLoading(false)
    }
  }

  const refreshNotes = async () => {
    if (activeView === 'Reminders') return true
    const requestVersion = ++notesRequestRef.current
    setLoading(true)
    setError('')

    try {
      const response = await fetchNotesForView(activeView, selectedLabel, debouncedSearch)
      if (requestVersion !== notesRequestRef.current) return false

      if (!Array.isArray(response.data)) {
        throw new Error('The backend returned an unexpected notes response.')
      }

      setNotes(response.data)
      return true
    } catch (requestError) {
      if (requestVersion === notesRequestRef.current) {
        setError(getApiErrorDetails(requestError).message)
      }
      return false
    } finally {
      if (requestVersion === notesRequestRef.current) setLoading(false)
    }
  }

  const handleLabelMutation = async (mutation, ...args) => {
    try {
      await mutation(...args)
      const refreshed = await refreshLabels()
      if (!refreshed) {
        throw new Error('Label saved, but the latest labels could not be loaded. Use Retry to refresh.')
      }
      return true
    } catch (requestError) {
      throw new Error(getApiErrorDetails(requestError).message, {
        cause: requestError,
      })
    }
  }

  const handleNoteLabelAction = async (noteId, labelId, action) => {
    try {
      if (action === 'assign') {
        await assignLabelToNote(noteId, labelId)
      } else {
        await removeLabelFromNote(noteId, labelId)
      }
      const refreshed = await refreshNotes()
      if (!refreshed) {
        throw new Error('Label updated, but the latest notes could not be loaded. Use Try again to refresh.')
      }
      return true
    } catch (requestError) {
      throw new Error(getApiErrorDetails(requestError).message, {
        cause: requestError,
      })
    }
  }

  const handleAction = async (note, actionName) => {
    if (actionName === 'delete' && !window.confirm('Permanently delete this note? This action cannot be undone.')) {
      return
    }

    const actions = {
      pin: pinNote,
      unpin: unpinNote,
      archive: archiveNote,
      unarchive: unarchiveNote,
      trash: trashNote,
      restore: restoreNote,
      delete: deleteNote,
    }

    setSuccessMessage('')

    try {
      await actions[actionName](note.id)
      const refreshed = await refreshNotes()
      if (!refreshed) {
        throw new Error('Note updated, but the latest notes could not be loaded. Use Try again to refresh.')
      }

      const successMessages = {
        pin: 'Note pinned',
        unpin: 'Note unpinned',
        archive: 'Note archived',
        unarchive: 'Note unarchived',
        trash: 'Note moved to trash',
        restore: 'Note restored',
        delete: 'Note permanently deleted',
      }
      setSuccessMessage(successMessages[actionName])
    } catch (requestError) {
      throw new Error(getApiErrorDetails(requestError).message, {
        cause: requestError,
      })
    }
  }

  const handleCreate = async (noteData) => {
    setSuccessMessage('')

    try {
      await createNote(noteData)
      setCreating(false)
      const refreshed = await refreshNotes()
      if (refreshed) {
        setSuccessMessage('Note created successfully')
      } else {
        setError('Note created, but the latest notes could not be loaded. Use Try again to refresh.')
      }
    } catch (requestError) {
      throw new Error(getApiErrorDetails(requestError).message, {
        cause: requestError,
      })
    }
  }

  const handleUpdated = async () => {
    setSuccessMessage('')
    const refreshed = await refreshNotes()
    if (refreshed) setSuccessMessage('Note updated successfully')
  }

  const viewName = activeView === 'Label' ? (selectedLabel?.name || 'Label') : activeView
  const emptyState = debouncedSearch
    ? {
      title: 'No matching notes',
      description: `No notes match "${debouncedSearch}" in ${viewName}.`,
    }
    : activeView === 'Notes'
      ? {
        title: 'No notes yet',
        description: 'Your active notes will appear here when you create them.',
      }
      : activeView === 'Pinned'
        ? {
          title: 'No pinned notes',
          description: 'Notes you pin will appear here.',
        }
        : activeView === 'Archive'
          ? {
            title: 'No archived notes',
            description: 'Archived notes will appear here.',
          }
          : activeView === 'Trash'
            ? {
              title: 'Trash is empty',
              description: 'Notes moved to trash will appear here.',
            }
            : {
              title: 'No notes with this label',
              description: 'Notes assigned this label will appear here.',
            }

  return (
    <div className="dashboard-layout">
      <Sidebar
        activeItem={activeView}
        selectedLabelId={selectedLabel?.id}
        labels={labels}
        labelsLoading={labelsLoading}
        labelsError={labelsError}
        onNavigate={(view) => {
          clearSearchState()
          setSelectedLabel(null)
          setActiveView(view)
        }}
        onSelectLabel={(label) => {
          clearSearchState()
          setSelectedLabel(label)
          setActiveView('Label')
        }}
        onManageLabels={() => setManagingLabels(true)}
        onRetryLabels={handleRetryLabels}
      />
      <section className="dashboard-content" aria-labelledby="notes-heading">
        <div className="dashboard-heading">
          <div>
            <h1 id="notes-heading">
              {activeView === 'Reminders'
                ? 'Reminders'
                : debouncedSearch
                  ? 'Search results'
                  : activeView === 'Notes'
                    ? 'Your Notes'
                    : activeView === 'Pinned'
                      ? 'Pinned notes'
                      : activeView === 'Label' ? selectedLabel?.name : activeView}
            </h1>
            <p>
              {activeView === 'Reminders'
                ? 'Reminders saved for your notes.'
                : debouncedSearch
                  ? `Notes matching "${debouncedSearch}" in ${viewName}.`
                  : activeView === 'Notes'
                    ? 'Keep your thoughts organized in one place.'
                    : activeView === 'Pinned'
                      ? 'Important notes you have pinned.'
                      : activeView === 'Archive'
                        ? 'Notes you have archived.'
                        : activeView === 'Trash'
                          ? 'Notes you have moved to trash.'
                          : `Notes with the ${selectedLabel?.name || 'selected'} label.`}
            </p>
          </div>
          <div className="dashboard-heading-actions">
            <ExcelTools onImported={refreshNotes} />
            {activeView === 'Notes' && (
              <button
                type="button"
                className="create-note-button"
                onClick={() => setCreating(true)}
                disabled={creating || savingNote}
              >
                Create note
              </button>
            )}
          </div>
        </div>

        {successMessage && !error && (
          <p className="dashboard-success" role="status">{successMessage}</p>
        )}

        {activeView !== 'Reminders' && (debouncedSearch || selectedLabel || activeView !== 'Notes') && (
          <div className="filter-summary" aria-label="Active filters">
            <span className="filter-chip">View: {viewName}</span>
            {debouncedSearch && <span className="filter-chip">Search: "{debouncedSearch}"</span>}
            {selectedLabel && <span className="filter-chip">Label: {selectedLabel.name}</span>}
            <button type="button" className="clear-filters-button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}

        {activeView !== 'Reminders' && loading && (
          <p className="dashboard-status" role="status">Loading your notes...</p>
        )}

        {activeView !== 'Reminders' && !loading && error && (
          <div className="dashboard-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={handleRetry}>Try again</button>
          </div>
        )}

        {activeView !== 'Reminders' && !loading && !error && notes.length === 0 && (
          <div className="dashboard-empty">
            <h2>{emptyState.title}</h2>
            <p>{emptyState.description}</p>
          </div>
        )}

        {activeView !== 'Reminders' && !loading && !error && notes.length > 0 && (
          <NoteList
            notes={notes}
            onOpenNote={setOpenNoteId}
            onAction={handleAction}
            view={activeView}
          />
        )}

        {activeView === 'Reminders' && (
          <RemindersPage
            refreshKey={remindersRefreshKey}
            onOpenNote={setOpenNoteId}
          />
        )}
      </section>

      {creating && (
        <div className="note-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !savingNote) setCreating(false)
        }}>
          <section className="note-modal" role="dialog" aria-modal="true" aria-label="Create note">
            <NoteEditor
              mode="create"
              onSave={handleCreate}
              onCancel={() => setCreating(false)}
              onBusyChange={setSavingNote}
            />
          </section>
        </div>
      )}

      {openNoteId !== null && (
        <NoteModal
          key={openNoteId}
          noteId={openNoteId}
          labels={labels}
          labelsLoading={labelsLoading}
          labelsError={labelsError}
          onRetryLabels={handleRetryLabels}
          onLabelAction={handleNoteLabelAction}
          onClose={() => setOpenNoteId(null)}
          onUpdated={handleUpdated}
          onReminderChanged={() => setRemindersRefreshKey((current) => current + 1)}
        />
      )}
      {managingLabels && (
        <LabelManager
          labels={labels}
          loading={labelsLoading}
          error={labelsError}
          onRetry={handleRetryLabels}
          onCreate={(labelData) => handleLabelMutation(createLabel, labelData)}
          onUpdate={(labelId, labelData) => handleLabelMutation(updateLabel, labelId, labelData)}
          onDelete={(labelId) => handleLabelMutation(deleteLabel, labelId)}
          onClose={() => setManagingLabels(false)}
        />
      )}
    </div>
  )
}

export default DashboardPage

import { StrictMode } from 'react'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RemindersPage from './RemindersPage'
import {
  cancelReminder,
  completeReminder,
  deleteReminder,
  getAllReminders,
  getUpcomingReminders,
  updateReminder,
} from '../services/reminderService'

vi.mock('../services/reminderService', () => ({
  cancelReminder: vi.fn(),
  completeReminder: vi.fn(),
  deleteReminder: vi.fn(),
  getAllReminders: vi.fn(),
  getUpcomingReminders: vi.fn(),
  updateReminder: vi.fn(),
}))

const sampleReminder = {
  id: 7,
  noteId: 3,
  noteTitle: 'Release notes',
  status: 'PENDING',
  reminderAt: '2999-01-01T10:30:00',
}

function createDeferred() {
  let resolve
  const promise = new Promise((res) => { resolve = res })
  return { promise, resolve }
}

function renderPage() {
  return render(
    <StrictMode>
      <RemindersPage />
    </StrictMode>,
  )
}

describe('RemindersPage', () => {
  beforeEach(() => {
    getAllReminders.mockReset().mockResolvedValue({ data: [sampleReminder] })
    getUpcomingReminders.mockReset().mockResolvedValue({ data: [sampleReminder] })
    cancelReminder.mockReset().mockResolvedValue({ data: {} })
    completeReminder.mockReset().mockResolvedValue({ data: {} })
    deleteReminder.mockReset().mockResolvedValue({ data: undefined })
    updateReminder.mockReset().mockResolvedValue({ data: {} })
  })

  it('finishes initial loading under StrictMode and displays reminders', async () => {
    renderPage()

    expect(await screen.findByText('Release notes')).toBeInTheDocument()
    expect(screen.queryByText('Loading your reminders...')).not.toBeInTheDocument()
    expect(screen.queryByText('Refreshing reminders...')).not.toBeInTheDocument()
    expect(getAllReminders).toHaveBeenCalledTimes(1)
    expect(getUpcomingReminders).toHaveBeenCalledTimes(1)
  })

  it('shows an initial load error under StrictMode instead of staying loading', async () => {
    getAllReminders.mockReset().mockRejectedValue(new Error('Backend reminders failed'))

    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('Backend reminders failed')
    expect(screen.queryByText('Loading your reminders...')).not.toBeInTheDocument()
    expect(screen.queryByText('Refreshing reminders...')).not.toBeInTheDocument()
  })

  it('ignores a stale initial response after the page is unmounted', async () => {
    const pending = createDeferred()
    getAllReminders.mockReset().mockReturnValue(pending.promise)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const view = renderPage()

    try {
      await waitFor(() => expect(getAllReminders).toHaveBeenCalledTimes(1))
      view.unmount()

      await act(async () => {
        pending.resolve({ data: [{ ...sampleReminder, id: 99, noteTitle: 'Stale reminder' }] })
        await pending.promise
      })

      const warnedAboutStateUpdate = consoleError.mock.calls.some(([message]) => (
        String(message).includes('state update')
      ))
      expect(warnedAboutStateUpdate).toBe(false)
    } finally {
      consoleError.mockRestore()
    }
  })

  it('keeps complete, cancel, and delete actions working', async () => {
    renderPage()
    await screen.findByText('Release notes')

    fireEvent.click(screen.getByRole('button', { name: 'Mark complete' }))
    await waitFor(() => expect(completeReminder).toHaveBeenCalledWith(7))
    expect(await screen.findByText('Reminder completed')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel reminder' }))
    await waitFor(() => expect(cancelReminder).toHaveBeenCalledWith(7))
    expect(await screen.findByText('Reminder cancelled')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(deleteReminder).toHaveBeenCalledWith(7))
    expect(await screen.findByText('Reminder deleted')).toBeInTheDocument()
  })

  it('keeps reminder updates working', async () => {
    renderPage()
    await screen.findByText('Release notes')

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit reminder' })
    fireEvent.change(within(dialog).getByLabelText('Date'), { target: { value: '2999-01-02' } })
    fireEvent.change(within(dialog).getByLabelText('Time'), { target: { value: '11:30' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save reminder' }))

    await waitFor(() => expect(updateReminder).toHaveBeenCalledWith(7, '2999-01-02T11:30:00'))
    expect(await screen.findByText('Reminder updated')).toBeInTheDocument()
  })
})

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NOTE_COLORS, getNoteColorStyle } from '../constants/colors'
import NoteCard from './NoteCard'
import NoteEditor from './NoteEditor'

describe('note color personalization', () => {
  it('preselects a stored color and sends the selected color on edit', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(
      <NoteEditor
        mode="edit"
        note={{ title: 'Colored note', description: 'Details', color: '#d3e3fd' }}
        onSave={onSave}
        onCancel={vi.fn()}
        onBusyChange={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Blue note color' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Yellow note color' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({
      title: 'Colored note',
      description: 'Details',
      color: '#fff3c4',
    }))
  })

  it('renders a note card with the stored background color', () => {
    render(
      <NoteCard
        note={{ id: 1, title: 'Colored', description: 'Visible color', color: '#d8f3dc' }}
        onOpen={vi.fn()}
        onAction={vi.fn()}
      />,
    )

    const card = screen.getByRole('button', { name: 'Open note Colored' }).closest('article')
    expect(card).toHaveStyle({ backgroundColor: '#d8f3dc' })
  })

  it('keeps readable text variables for every supported note color', () => {
    NOTE_COLORS.filter((color) => color.value).forEach(({ value }) => {
      const style = getNoteColorStyle(value)
      expect(style['--note-bg']).toBe(value)
      expect(style['--note-text']).toBe('#2f3540')
      expect(style['--note-muted']).toBe('#4b5361')
      expect(style['--note-surface']).toBe('rgba(255, 255, 255, 0.55)')
    })
  })

  it('sets readable color variables for a light note card in either theme', () => {
    render(
      <NoteCard
        note={{ id: 3, title: 'Yellow', description: 'Visible color', color: '#fff3c4' }}
        onOpen={vi.fn()}
        onAction={vi.fn()}
      />,
    )

    const card = screen.getByRole('button', { name: 'Open note Yellow' }).closest('article')
    expect(card).toHaveStyle({ backgroundColor: '#fff3c4' })
    expect(card.style.getPropertyValue('--note-bg')).toBe('#fff3c4')
    expect(card.style.getPropertyValue('--note-text')).toBe('#2f3540')
    expect(card.style.getPropertyValue('--note-muted')).toBe('#4b5361')
  })

  it('ignores an unsupported color instead of applying it to the card', () => {
    render(
      <NoteCard
        note={{ id: 2, title: 'Plain', description: 'No color', color: 'expression(alert(1))' }}
        onOpen={vi.fn()}
        onAction={vi.fn()}
      />,
    )

    const card = screen.getByRole('button', { name: 'Open note Plain' }).closest('article')
    expect(card.style.backgroundColor).toBe('')
    expect(card.style.getPropertyValue('--note-bg')).toBe('')
  })
})

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import LabelManager from './LabelManager'

describe('LabelManager', () => {
  it('renders a visible swatch using the color returned by the backend', () => {
    render(
      <LabelManager
        labels={[
          { id: 1, name: 'Personal', color: '#d32f2f' },
          { id: 2, name: 'Work' },
        ]}
        loading={false}
        error=""
        onRetry={vi.fn()}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onClose={vi.fn()}
      />
    )

    const personalRow = screen.getByRole('button', { name: 'Edit Personal' }).closest('li')
    expect(personalRow.querySelector('.managed-label-color-swatch')).toHaveStyle({
      backgroundColor: '#d32f2f',
    })
    expect(personalRow).toHaveTextContent('#d32f2f')

    const workRow = screen.getByRole('button', { name: 'Edit Work' }).closest('li')
    expect(workRow.querySelector('.managed-label-color-swatch')).toBeNull()
  })

  it('creates a label with a color chosen from the palette', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined)
    render(
      <LabelManager
        labels={[]}
        loading={false}
        error=""
        onRetry={vi.fn()}
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Label name'), { target: { value: 'Study' } })
    fireEvent.click(screen.getByRole('button', { name: 'Blue label color' }))
    expect(screen.getByLabelText('Color (optional)')).toHaveValue('#d3e3fd')

    fireEvent.click(screen.getByRole('button', { name: 'Create label' }))

    await waitFor(() => expect(onCreate).toHaveBeenCalledWith({
      name: 'Study',
      color: '#d3e3fd',
    }))
  })

  it('rejects a malformed label color locally', () => {
    render(
      <LabelManager
        labels={[]}
        loading={false}
        error=""
        onRetry={vi.fn()}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    fireEvent.change(screen.getByLabelText('Label name'), { target: { value: 'Study' } })
    fireEvent.change(screen.getByLabelText('Color (optional)'), { target: { value: 'red' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create label' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Use a hex color')
  })
})

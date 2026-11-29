import { render, screen } from '@testing-library/react'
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
})

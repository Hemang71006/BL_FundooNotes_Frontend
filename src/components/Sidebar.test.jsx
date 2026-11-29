import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Sidebar from './Sidebar'

describe('Sidebar', () => {
  it('applies the saved label color to the sidebar label dot', () => {
    const onSelectLabel = vi.fn()
    render(
      <Sidebar
        labels={[
          { id: 1, name: 'Personal', color: '#123456' },
          { id: 2, name: 'Work' },
        ]}
        onSelectLabel={onSelectLabel}
      />
    )

    const personalButton = screen.getByRole('button', { name: /Personal/ })
    expect(personalButton.querySelector('.sidebar-label-dot')).toHaveStyle({ color: '#123456' })

    const workButton = screen.getByRole('button', { name: /Work/ })
    expect(workButton.querySelector('.sidebar-label-dot')).not.toHaveStyle({ color: '#123456' })

    fireEvent.click(personalButton)
    expect(onSelectLabel).toHaveBeenCalledWith({ id: 1, name: 'Personal', color: '#123456' })
  })
})

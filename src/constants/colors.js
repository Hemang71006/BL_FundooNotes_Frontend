/*
 * Project: Fundoo Notes Frontend
 * Module: Color Palette
 * Author: Hemang
 * Date: 29-11-2026
 * Description: Shared, safe color choices for note and label personalization.
 */

export const NOTE_COLORS = [
  { value: '', name: 'Default', hex: '#ffffff' },
  { value: '#fff3c4', name: 'Yellow', hex: '#fff3c4' },
  { value: '#d3e3fd', name: 'Blue', hex: '#d3e3fd' },
  { value: '#d8f3dc', name: 'Green', hex: '#d8f3dc' },
  { value: '#f8d7da', name: 'Red', hex: '#f8d7da' },
  { value: '#ede7f6', name: 'Purple', hex: '#ede7f6' },
]

export function isHexColor(value) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value.trim())
}

export function safeColor(value) {
  return isHexColor(value) ? value.trim() : ''
}

function relativeLuminance(hex) {
  const channels = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

export function getNoteColorStyle(value) {
  const color = safeColor(value)
  if (!color) return {}

  const prefersDarkText = relativeLuminance(color) > 0.45

  return {
    '--note-bg': color,
    '--note-text': prefersDarkText ? '#2f3540' : '#f8fafc',
    '--note-muted': prefersDarkText ? '#4b5361' : '#e2e8f0',
    '--note-surface': prefersDarkText ? 'rgba(255, 255, 255, 0.55)' : 'rgba(0, 0, 0, 0.28)',
    '--note-border': prefersDarkText ? 'rgba(47, 53, 64, 0.18)' : 'rgba(248, 250, 252, 0.24)',
  }
}

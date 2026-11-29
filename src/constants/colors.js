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

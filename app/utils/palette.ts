/** localStorage key for the chosen set of accent colors. No key, or anything unknown, means coral. */
export const PALETTE_STORAGE_KEY = 'palette'

/** Coral is the one the page is drawn in; the others override it through `data-palette` on <html> (tokens.css). */
export const PALETTES = [
  { name: 'coral', label: 'Coral' },
  { name: 'aurora', label: 'Aurora' },
  { name: 'lima', label: 'Lima' },
] as const

export type PaletteName = (typeof PALETTES)[number]['name']

export const isPalette = (value: unknown): value is PaletteName => PALETTES.some((palette) => palette.name === value)

/** Hints only some browsers give (saveData and deviceMemory are Chromium's). Missing means "unknown", not "weak". */
type DeviceHints = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }

const MIN_CORES = 4
const MIN_MEMORY_GB = 4

const matches = (query: string) => matchMedia(query).matches

/** The first card may lean toward the pointer: there is a precise one and the visitor accepts motion. */
export function canTilt(): boolean {
  return matches('(pointer: fine)') && !matches('(prefers-reduced-motion: reduce)')
}

/** The hero may draw its lines. When this is false their code is never requested and the gradient stays alone. */
export function canRunScene(): boolean {
  if (!canTilt() || !matches('(min-width: 48rem)')) return false
  const device: DeviceHints = navigator
  if (device.connection?.saveData) return false
  if ((device.hardwareConcurrency ?? 0) < MIN_CORES) return false
  if (device.deviceMemory !== undefined && device.deviceMemory < MIN_MEMORY_GB) return false
  return document.createElement('canvas').getContext('2d') !== null
}

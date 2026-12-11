export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const MAX_IMAGE_PIXELS = 12_000_000;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_DESCRIPTION = 1500;
export const EMERGENCY_MESSAGE = 'Call emergency services now. In India, call 112. Elsewhere, call your local emergency number.';

const indicators = [
  /\b(?:unconscious|unresponsive|not breathing|stopped breathing|(?:can(?:not|'t)|unable to) breathe|gasping for air|cardiac arrest|anaphylaxis|severe bleeding|bleeding heavily|bleeding (?:won't|will not) stop|choking|won't wake up|will not wake up|passed out and (?:isn't|is not) waking up)\b/g,
  /\b(?:face droop(?:ing)?|suspected stroke|severe chest pain|crushing chest pain|tongue swelling with trouble breathing)\b/g
];

export function detectsEmergency(description) {
  const text = description.toLowerCase().replaceAll('’', "'");
  return indicators.some((pattern) => [...text.matchAll(pattern)].some(({ index }) => {
    const before = text.slice(0, index);
    return !/\b(?:no|never|without|not|denies)\s+(?:(?:any|signs of|currently)\s+)*$/.test(before);
  }));
}

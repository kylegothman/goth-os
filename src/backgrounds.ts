/**
 * Desktop backgrounds: each entry is a folder of ASCII frames in ascii-frames/<id>/,
 * bundled into public/assets/ascii/<id>.txt by scripts/bundle-ascii.mjs.
 * To add one, drop a folder of zero-padded .txt frames there and list it here.
 */
export interface Background {
  id: string;
  name: string;
  /** Playback speed in frames per second. */
  fps: number;
}

export const BACKGROUNDS: Background[] = [
  { id: 'spheres', name: 'Spheres', fps: 24 },
  { id: 'ring', name: 'Ring', fps: 24 },
  { id: 'circles', name: 'Circles', fps: 24 },
  { id: 'squares', name: 'Squares', fps: 24 },
  { id: 'bubbles', name: 'Bubbles', fps: 24 },
  { id: 'bubbles-color', name: 'Bubbles (Color)', fps: 24 },
  { id: 'waves', name: 'Waves', fps: 24 },
  // Colour sets (converted Nov 2026; the bundle's own fps wins over this fallback)
  { id: 'jellyfish', name: 'Jellyfish', fps: 30 },
  { id: 'lilac', name: 'Lilac', fps: 30 },
  { id: 'butterfly', name: 'Butterfly', fps: 30 },
  { id: 'planet', name: 'Planet', fps: 30 },
  { id: 'goldfish', name: 'Goldfish', fps: 30 },
  // Procedural 16:9 loops (render_backgrounds.py next to the converter, Nov 2026)
  { id: 'tesseract', name: 'Tesseract', fps: 24 },
  { id: 'orbit', name: 'Orbit', fps: 24 },
  { id: 'nebula', name: 'Nebula', fps: 24 },
  { id: 'smoke', name: 'Smoke', fps: 24 },
  // Generated with Kling 4.0 via Weave (Nov 2026), converted at 180 columns
  { id: 'koi', name: 'Koi', fps: 24 },
  { id: 'moth', name: 'Moth', fps: 24 },
];

export const DEFAULT_BACKGROUND = BACKGROUNDS.find((bg) => bg.id === 'bubbles') ?? BACKGROUNDS[0];

// Bumped (v1 → v2) when the default became Bubbles, so choices stored during the
// picker's first days don't hide the new default. Bump again if the default changes.
const STORAGE_KEY = 'desktop-background-v2';

export function loadSavedBackground(): Background {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    return BACKGROUNDS.find((bg) => bg.id === id) ?? DEFAULT_BACKGROUND;
  } catch {
    return DEFAULT_BACKGROUND;
  }
}

export function saveBackground(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* storage unavailable (private mode, etc.) — the choice just won't persist */
  }
}

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { assetPath } from '../utils/assetPath';
import type { Background } from '../backgrounds';

/** Matches scripts/bundle-ascii.mjs: frames are joined with the ASCII record separator. */
const FRAME_SEPARATOR = '\x1e';
/** Sizing assumptions for a monospace <pre>: glyph width ≈ 0.6em, line height 1.2em. */
const CHAR_WIDTH_EM = 0.6;
const LINE_HEIGHT_EM = 1.2;
const MAX_FONT_PX = 16;
const MIN_FONT_PX = 5;

interface ColorSheet {
  url: string;
  sheetCols: number;
  sheetRows: number;
}

interface LoadedBackground {
  frames: string[];
  /** Playback rate: the set's own rate when it declares one, else the registry's. */
  fps: number;
  /** Sprite sheet with one pixel per character cell, or null for plain white sets. */
  color: ColorSheet | null;
}

interface BackgroundMeta {
  frames: number;
  rows: number;
  cols: number;
  fps?: number;
  color?: { sheetCols: number; sheetRows: number };
}

const cache = new Map<string, Promise<LoadedBackground>>();

/** Fetches a background once per session (text bundle + metadata); later calls reuse the same promise. */
export function loadBackground(background: Background): Promise<LoadedBackground> {
  let pending = cache.get(background.id);
  if (!pending) {
    const base = assetPath(`/assets/ascii/${background.id}`);
    pending = Promise.all([fetch(`${base}.txt`), fetch(`${base}.json`)]).then(async ([text, json]) => {
      if (!text.ok || !json.ok) throw new Error(`HTTP ${text.status}/${json.status} loading background "${background.id}"`);
      const meta = (await json.json()) as BackgroundMeta;
      const frames = (await text.text()).split(FRAME_SEPARATOR);
      return {
        frames,
        fps: meta.fps ?? background.fps,
        color: meta.color ? { url: `${base}.colors.png`, ...meta.color } : null,
      };
    });
    pending.catch(() => cache.delete(background.id));
    cache.set(background.id, pending);
  }
  return pending;
}

/**
 * Each glyph takes the colour of its cell: the frame's pixel in the sprite sheet is stretched over
 * the character grid as a background image, and `background-clip: text` lets it show only through
 * the glyphs. Changing frames is then just a background-position change.
 */
function colorStyle(color: ColorSheet, frame: number): CSSProperties {
  const col = frame % color.sheetCols;
  const row = Math.floor(frame / color.sheetCols);
  const x = color.sheetCols > 1 ? (col / (color.sheetCols - 1)) * 100 : 0;
  const y = color.sheetRows > 1 ? (row / (color.sheetRows - 1)) * 100 : 0;
  return {
    backgroundImage: `url(${color.url})`,
    backgroundSize: `${color.sheetCols * 100}% ${color.sheetRows * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
    backgroundRepeat: 'no-repeat',
    imageRendering: 'pixelated',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  };
}

interface ASCIIAnimationProps {
  background: Background;
  onLoaded?: (id: string) => void;
  onError?: (id: string, error: unknown) => void;
}

export default function ASCIIAnimation({ background, onLoaded, onError }: ASCIIAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<LoadedBackground | null>(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [fontSize, setFontSize] = useState(MAX_FONT_PX);

  // Latest callbacks without making them effect dependencies.
  const onLoadedRef = useRef(onLoaded);
  const onErrorRef = useRef(onError);
  onLoadedRef.current = onLoaded;
  onErrorRef.current = onError;

  // Load the set; the previous frames keep playing until the new ones are ready.
  useEffect(() => {
    let cancelled = false;
    loadBackground(background)
      .then((next) => {
        if (cancelled) return;
        // Decode the colour sheet before switching so the first coloured frame isn't white.
        const ready = next.color ? decodeImage(next.color.url) : Promise.resolve();
        return ready.then(() => {
          if (cancelled) return;
          setLoaded(next);
          setFrameIndex(0);
          onLoadedRef.current?.(background.id);
        });
      })
      .catch((error: unknown) => {
        if (!cancelled) onErrorRef.current?.(background.id, error);
      });
    return () => {
      cancelled = true;
    };
  }, [background]);

  // Play
  useEffect(() => {
    if (!loaded || loaded.frames.length === 0) return;
    const id = setInterval(() => {
      setFrameIndex((i) => (i + 1) % loaded.frames.length);
    }, 1000 / loaded.fps);
    return () => clearInterval(id);
  }, [loaded]);

  // Fit: shrink the type until a whole frame fits the desktop (never larger than the default size).
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !loaded || loaded.frames.length === 0) return;
    const lines = loaded.frames[0].split('\n');
    const rows = lines.length;
    const cols = Math.max(...lines.map((line) => line.length));

    const fit = () => {
      const byHeight = el.clientHeight / (rows * LINE_HEIGHT_EM);
      const byWidth = el.clientWidth / (cols * CHAR_WIDTH_EM);
      setFontSize(Math.max(MIN_FONT_PX, Math.min(MAX_FONT_PX, byHeight, byWidth)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [loaded]);

  const frames = loaded?.frames ?? [];
  const style: CSSProperties = {
    fontFamily: 'monospace',
    fontSize,
    lineHeight: LINE_HEIGHT_EM,
    ...(loaded?.color ? colorStyle(loaded.color, frameIndex) : {}),
  };

  return (
    <div
      ref={containerRef}
      id="ascii-animation"
      className="flex items-center justify-center w-full h-full absolute top-0 left-0 overflow-hidden text-white"
    >
      <pre style={style}>{frames[frameIndex]}</pre>
    </div>
  );
}

function decodeImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve(); // a missing sheet just leaves the set white
    img.src = url;
  });
}

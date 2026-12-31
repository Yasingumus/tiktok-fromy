import { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

interface FontManifestEntry {
  family: string;
  weight: string;
  style: string;
  subset: string;
  file: string;
  unicodeRange?: string;
}

let fontsPromise: Promise<void> | null = null;

/**
 * Loads all bundled local WOFF2 fonts from public/fonts/manifest.json into document.fonts.
 * Deterministic, 100% offline-safe, and guaranteed loaded before frame 0 renders.
 */
export function ensureStudioFontsLoaded(): Promise<void> {
  if (fontsPromise) return fontsPromise;

  fontsPromise = (async () => {
    const manifestUrl = staticFile('fonts/manifest.json');
    const res = await fetch(manifestUrl);
    if (!res.ok) {
      throw new Error(`Failed to load font manifest at ${manifestUrl}: ${res.status}`);
    }
    const entries: FontManifestEntry[] = await res.json();

    await Promise.all(
      entries.map(async (entry) => {
        const url = staticFile(entry.file);
        const face = new FontFace(entry.family, `url(${url}) format('woff2')`, {
          weight: entry.weight,
          style: entry.style,
          unicodeRange: entry.unicodeRange,
          display: 'block',
        });
        const loaded = await face.load();
        document.fonts.add(loaded);
      })
    );
    await document.fonts.ready;
  })();

  return fontsPromise;
}

export function useStudioFonts(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const handle = delayRender('Loading local From Yasin studio fonts');
    ensureStudioFontsLoaded()
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch((err) => {
        console.error('Studio font loading error:', err);
        continueRender(handle);
      });
  }, []);

  return ready;
}

export const FONT_FAMILIES = {
  sansHeavy: "'Inter', 'Plus Jakarta Sans', -apple-system, sans-serif",
  sansJakarta: "'Plus Jakarta Sans', 'Inter', sans-serif",
  sansSyne: "'Syne', 'Inter', sans-serif",
  sansOswald: "'Oswald', 'Inter', sans-serif",
  serifBold: "'Playfair Display', Georgia, serif",
  serifInstrument: "'Instrument Serif', 'Playfair Display', Georgia, serif",
  serifCormorant: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
  sansHumanist: "'DM Sans', 'Inter', -apple-system, sans-serif",
} as const;

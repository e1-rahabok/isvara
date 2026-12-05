// IBM Plex, the design's type, for the share cards (app/opengraph-image.tsx, app/(practice)/2am/opengraph-image.tsx):
// read from the WOFF files committed under public/fonts/, so building a card makes no network
// request (R-PERF-003). If a file cannot be read, the card still renders in the default face.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const FAMILIES: Record<string, string> = { 'IBM+Plex+Sans': 'ibm-plex-sans', 'IBM+Plex+Mono': 'ibm-plex-mono' };

export async function ogFont(family: string, weight: number, _text?: string): Promise<ArrayBuffer | null> {
  const folder = FAMILIES[family];
  if (!folder) return null;
  try {
    const file = join(process.cwd(), 'public', 'fonts', folder, `${folder}-latin-${weight}-normal.woff`);
    const buf = await readFile(file);
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  } catch {
    return null;
  }
}

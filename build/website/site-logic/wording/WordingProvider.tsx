'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { WordingFiles } from './load';

// The client's side of the wording folder (R-WORDING-001). A page's server code loads the files and wraps its page in the provider;
// a component reads an entry by a call that names the file and the entry as plain text: wording('home', 'ask-button').
// Providers nest, so the layout's files (frame, common) and the page's own files are all there.
const Context = createContext<WordingFiles>({});

export function WordingProvider({ files, children }: { files: WordingFiles; children: ReactNode }) {
  const outer = useContext(Context);
  const merged: WordingFiles = { ...outer };
  for (const [name, entries] of Object.entries(files)) merged[name] = { ...outer[name], ...entries };
  return <Context.Provider value={merged}>{children}</Context.Provider>;
}

export type Wording = (file: string, entry: string, values?: Record<string, string | number>) => string;

export function useWording(): Wording {
  const files = useContext(Context);
  return (file, entry, values) => {
    const value = files[file]?.[entry];
    if (value === undefined) throw new Error(`wording/${file}.md has no entry ${entry}`);
    return value.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_m, key: string) => {
      if (!values || !(key in values)) throw new Error(`wording/${file}.md, entry ${entry}: no value for {${key}}`);
      return String(values[key]);
    });
  };
}

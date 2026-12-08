'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { wordingOf } from './fill';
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

/** The files the page was given, merged as the provider nests them: for code that sends the words to a worker. */
export function useWordingFiles(): WordingFiles {
  return useContext(Context);
}

export function useWording(): Wording {
  return wordingOf(useContext(Context));
}

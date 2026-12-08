// A reader of wording over a set of loaded files (R-WORDING-001): a word in braces is filled from `values`, and a missing file,
// entry or value stops the call. The provider's hook, the server's reader and the health check's worker all read through it,
// so a plain object of files (which a worker can be sent) reads the same as the page does.
import type { WordingFiles } from './load';
import type { Wording } from './WordingProvider';

export function wordingOf(files: WordingFiles): Wording {
  return (file, entry, values) => {
    const value = files[file]?.[entry];
    if (value === undefined) throw new Error(`wording/${file}.md has no entry ${entry}`);
    return value.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_m, key: string) => {
      if (!values || !(key in values)) throw new Error(`wording/${file}.md, entry ${entry}: no value for {${key}}`);
      return String(values[key]);
    });
  };
}

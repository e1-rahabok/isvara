// The server's read of one wording entry (R-WORDING-001): for a page or a component that renders on the server, where the
// provider's hook is not available. A word in braces is filled from `values`. Code reads it as `import { readWording as wording }`
// and calls wording('<file>', '<entry>'), so the check of the wording finds the call.
import { loadWording } from './load';

export function readWording(file: string, entry: string, values?: Record<string, string | number>): string {
  const value = loadWording([file])[file]?.[entry];
  if (value === undefined) throw new Error(`wording/${file}.md has no entry ${entry}`);
  return value.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_m, key: string) => {
    if (!values || !(key in values)) throw new Error(`wording/${file}.md, entry ${entry}: no value for {${key}}`);
    return String(values[key]);
  });
}

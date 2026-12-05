# Vendored files

- `xlsx.full.min.js`: SheetJS 0.20.3, the patched release from cdn.sheetjs.com (Apache-2.0). The npm `xlsx@0.18.5` is abandoned with known vulnerabilities. Copied from isvara's `build/website/site-logic/health-check/xlsx-0.20.3.tgz`.
- `figtree/`: the Figtree font, weights 400, 500 and 600, as WOFF2 files of the Latin subset, with its licence `OFL.txt` (SIL Open Font License 1.1). From the npm package `@fontsource/figtree` 5.3.0.

The build copies both into the built folder, so the page loads nothing from a CDN or a font service.

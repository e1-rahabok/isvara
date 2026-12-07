// ESLint, flat config: Next.js's recommended rules (core web vitals + TypeScript). `npm run lint`.
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { FlatCompat } from '@eslint/eslintrc';
import wordingRules from './scripts/eslint-rules/no-typed-wording.mjs';

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

// The pages whose wording has moved to wording/ (R-WORDING-004): their code holds no typed text. A page joins the list in the pull request that moves it.
const moved = JSON.parse(readFileSync(new URL('./site-logic/wording/moved-pages.json', import.meta.url), 'utf8'));
const movedFiles = Object.entries(moved).filter(([page]) => page !== '_').flatMap(([, files]) => files);

const config = [
  {
    ignores: [
      '.next/**', 'node_modules/**', '.tmp/**', 'site-logic/health-check/*.tgz', 'next-env.d.ts',
      // Fleet Console is its own plain-JS app (fleet-console/CLAUDE.md), built into public/.
      'fleet-console/**', 'public/**',
      // Local, git-ignored: design exports and browser-test scratch.
      'Isvara.io UI redesign*/**', '.playwright-mcp/**',
    ],
  },
  { files: movedFiles, plugins: { wording: wordingRules }, rules: { 'wording/no-typed-wording': 'error' } },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      // `({ node, ...props })` drops react-markdown's node prop before it reaches the DOM.
      '@typescript-eslint/no-unused-vars': ['warn', { ignoreRestSiblings: true, argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
];

export default config;

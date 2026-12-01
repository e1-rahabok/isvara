// ESLint, flat config: Next.js's recommended rules (core web vitals + TypeScript). `npm run lint`.
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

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
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      // `({ node, ...props })` drops react-markdown's node prop before it reaches the DOM.
      '@typescript-eslint/no-unused-vars': ['warn', { ignoreRestSiblings: true, argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
];

export default config;

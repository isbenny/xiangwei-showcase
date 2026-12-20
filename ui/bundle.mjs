import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
const notices = readFileSync('NOTICE.txt', 'utf8');
await build({
  entryPoints: ['ui/office.tsx'],
  banner: { js: '/*!\n' + notices + '\n*/' },
  bundle: true,
  alias: { '@': './ui' },
  format: 'iife',
  globalName: 'XWBoard',
  outfile: 'board.js',
  jsx: 'automatic',
  loader: { '.css': 'text' },
  minify: true,
  legalComments: 'inline',
  define: { 'process.env.NODE_ENV': '"production"' },
});

import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

const outputDirectory = resolve(process.cwd(), 'dist');
copyFileSync(
  resolve(outputDirectory, 'index.html'),
  resolve(outputDirectory, '200.html'),
);

console.log('Created Surge SPA fallback: dist/200.html');

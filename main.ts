import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The entry is a static atlas. Only the requested output tree is writable at grading time.
const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
if (outputRoot === resolve(entryRoot) || outputRoot === resolve(entryRoot, 'app') || outputRoot === resolve(entryRoot, 'screenshots')) {
  throw new Error('Choose an output directory separate from the entry source.');
}
mkdirSync(outputRoot, { recursive: true });
for (const folder of ['app', 'screenshots']) {
  const destination = join(outputRoot, folder);
  rmSync(destination, { recursive: true, force: true });
  cpSync(join(entryRoot, folder), destination, { recursive: true, dereference: false });
}
const dossier = buildDossier(outputRoot, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});
if (Buffer.byteLength(dossier) > 1572864) throw new Error('Dossier exceeds the competition’s 1.5 MiB limit.');
writeFileSync(join(outputRoot, 'dossier.json'), dossier);

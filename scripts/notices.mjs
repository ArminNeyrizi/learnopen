import { readdir, mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';

// Keep upstream license text accessible in the running, bundled application.
const target = 'public/licenses';
await mkdir(target, { recursive: true });
for (const name of [
  '@fontsource-variable/vazirmatn',
  'katex',
  'lucide-react',
  'markdown-it',
  'react',
  'react-dom',
  'next',
  'pdf-lib',
  'sharp',
  'busboy',
]) {
  const dir = path.join('node_modules', name);
  const files = (await readdir(dir)).filter((f) => /^(license|licence|ofl|copying)(\.|$)/i.test(f));
  if (!files.length) throw Error('Missing license for ' + name);
  for (const file of files)
    await copyFile(
      path.join(dir, file),
      path.join(target, name.replace(/[@/]/g, '') + '-' + file + '.txt'),
    );
}

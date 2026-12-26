// Build the offline page from the source files. No dependencies or server required.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = name => readFileSync(new URL('./src/' + name, import.meta.url), 'utf8');
const js = ['art.js', 'sfx.js', 'brain.js', 'ui.js'].map(read).join('\n');
const page = read('game.html')
  .replace('/*STYLE*/', () => read('style.css'))
  .replace('/*CODE*/', () => '(()=>{\n' + js + '\n})();');
const output = new URL('./index.html', import.meta.url);
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== page) {
    throw new Error('index.html is out of date. Run node build.mjs and commit the result.');
  }
  const readme = readFileSync(new URL('./README.md', import.meta.url), 'utf8');
  if (!page.includes('<html lang="en">') || /\p{Script=Han}/u.test(page + readme)) {
    throw new Error('Check the English game text and README before publishing.');
  }
  // A changed animation needs a fresh URL so existing readers see the new frames.
  const preview = readme.match(/!\[[^\]]*\]\((docs\/exit-hypothesis-en-[a-f0-9]+\.gif)\)/)?.[1];
  if (!preview) throw new Error('The English gameplay preview is missing from the README.');
  const gif = readFileSync(new URL(preview, import.meta.url));
  const version = createHash('sha256').update(gif).digest('hex').slice(0, 10);
  const expected = `docs/exit-hypothesis-en-${version}.gif`;
  if (preview !== expected) throw new Error(`Rename the preview to ${expected} and update README.md.`);
  console.log('Verified the standalone build, English text and versioned preview URL.');
} else {
  writeFileSync(output, page);
  console.log('Built index.html');
}

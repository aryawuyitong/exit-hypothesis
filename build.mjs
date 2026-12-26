// Build the offline page from the source files. No dependencies or server required.
import { readFileSync, writeFileSync } from 'node:fs';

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
  console.log('index.html matches the source files.');
} else {
  writeFileSync(output, page);
  console.log('Built index.html');
}

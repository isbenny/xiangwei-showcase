// Build a standalone, network-independent file for in-room demonstrations.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const read = (name) => readFileSync(new URL(name, import.meta.url));
const data = (name, type) => 'data:' + type + ';base64,' + read(name).toString('base64');
const assets = [0, 1, 2].map((i) => data('lesson' + i + '.mp4', 'video/mp4'));
const html = read('index.html')
  .toString()
  .replace(/\?v=[a-f0-9]+(?=")/g, '')
  .replace(
    /<link rel="stylesheet" href="design.css"\s*\/?>/,
    () =>
      '<style>' +
      read('design.css') +
      '</style><script>window.offlineClips=' +
      JSON.stringify(assets) +
      '</script>',
  )
  .replace(
    /<script src="([a-z]+\.js)"><\/script>/g,
    (_, name) => '<script>' + read(name) + '\n</script>',
  )
  .replace(
    /<link rel="stylesheet" href="(studio|work|teaching|campus)\.css"\s*\/?>/g,
    (_, name) => '<style>' + read(name + '.css') + '</style>',
  )
  .replaceAll('portrait.webp', data('portrait.webp', 'image/webp'))
  .replaceAll('mark.svg', data('mark.svg', 'image/svg+xml'));
if (
  html.includes('<script src') ||
  html.includes('<link rel="stylesheet"') ||
  !html.includes('const Campus =') ||
  !html.includes('window.offlineClips=[') ||
  !html.includes('function renderRoute')
)
  throw Error('Unexpected asset layout');
const path = fileURLToPath(new URL('./xiangwei-demo.html', import.meta.url));
writeFileSync(path, html);
console.log('Standalone HTML', Buffer.byteLength(html), 'bytes');

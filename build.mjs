// Inline local UI code once. The web entry keeps browser classroom sync and on-demand
// media, while the file: version embeds all media for network-independent meetings.
import { readFileSync, writeFileSync } from 'node:fs';
import Pilot from './pilot.js';
import Geo from './geo.js';
import { fileURLToPath } from 'node:url';
const read = (name) => readFileSync(new URL(name, import.meta.url));
const data = (name, type) => 'data:' + type + ';base64,' + read(name).toString('base64');
const markup = read('index.html')
  .toString()
  .replace(/\?v=[a-f0-9]+(?=")/g, '')
  .replace(
    /<link rel="stylesheet" href="([a-z]+\.css)"\s*\/?>/g,
    (_, name) =>
      (name === 'report.css' ? '<style data-report>' : '<style>') + read(name) + '</style>',
  )
  .replace(
    /<script src="([a-z]+\.js)"><\/script>/g,
    (_, name) => '<script>' + read(name) + '\n</script>',
  )
  .replaceAll('mark.svg', data('mark.svg', 'image/svg+xml'));
if (
  markup.includes('<script src') ||
  markup.includes('<link rel="stylesheet"') ||
  !markup.includes('const Campus =') ||
  !markup.includes('function renderRoute')
)
  throw Error('Unexpected asset layout');
const online = markup.replace(
  '</head>',
  () => `<script>if (!location.hash) history.replaceState(null, '', '#education')</script></head>`,
);
const assets = [0, 1, 2].map((i) => data('lesson' + i + '.mp4', 'video/mp4'));
const offline = markup
  .replace(
    '</style>',
    () => '</style><script>window.offlineClips=' + JSON.stringify(assets) + '</script>',
  )
  .replaceAll('portrait.webp', data('portrait.webp', 'image/webp'));
if (!offline.includes('window.offlineClips=[') || online.includes('window.offlineClips=['))
  throw Error('Unexpected media mode');
function output(name, html) {
  const path = fileURLToPath(new URL(name, import.meta.url));
  if (process.argv.includes('--check')) {
    if (read(name).toString() !== html) throw Error(name + ' is stale. Run node build.mjs.');
  } else writeFileSync(path, html);
  console.log(name, Buffer.byteLength(html), 'bytes');
}
output('classroom.html', online);
output('garden.html', Geo.render(Geo.example));
const example = Pilot.review(
  {
    aim: 4,
    project: '教学试点样例（模拟小班）',
    context: 1,
    mode: 0,
    target: '示范课按有效观看覆盖 95% 核对补课完成情况。保留原始签到，禁止重复计数。',
  },
  null,
  Date.parse('2026-12-21T00:00:00+08:00'),
);
output('pilot-example.html', Pilot.standalone(example, read('report.css').toString()));
if (!process.argv.includes('--check')) output('xiangwei-demo.html', offline);

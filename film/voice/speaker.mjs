import { phonemes } from './phone.mjs';
import * as ort from '../vendor/ort.wasm.min.mjs';
const sha = '05d793700b0b507f760c183c0e39bdd6a97b43d32fdc7bf7b54a5179f1b11222';
const remote =
  'https://huggingface.co/csukuangfj/kokoro-int8-multi-lang-v1_1/resolve/1355334be009ccce397060ee639a874137a128fa/model.int8.onnx';
const notify = (progress) => postMessage({ progress });
let session,
  dict,
  voices = {};
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('../vendor/', import.meta.url).href;
async function weights() {
  let store;
  try {
    store = await caches.open('xw-voice-1');
    const item = await store.match(remote);
    if (item) return await item.arrayBuffer();
  } catch {}
  let res;
  if (['localhost', '127.0.0.1'].includes(location.hostname))
    res = await fetch('./model.onnx').catch(() => null);
  if (!res?.ok) {
    notify('正在取回普通话模型，首次约 109 MB，文稿保留在本机');
    res = await fetch(remote, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(240000),
    }).catch(() => {
      throw Error('配音模型下载受阻，请使用离线包，或试用口播及录播原声。');
    });
  }
  if (!res.ok) throw Error('配音模型暂时无法读取，可使用离线工作台。');
  const reader = res.body.getReader(),
    arr = new Uint8Array(114203914);
  let offset = 0,
    last = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    arr.set(value, offset);
    offset += value.length;
    if (offset - last > 1000000) {
      last = offset;
      notify('正在加载普通话模型 ' + Math.round((offset / arr.length) * 100) + '%');
    }
  }
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', arr));
  if (Array.from(sum, (n) => n.toString(16).padStart(2, '0')).join('') !== sha)
    throw Error('模型文件不完整，请重试。');
  try {
    await store?.put(remote, new Response(arr));
  } catch {}
  return arr.buffer;
}
async function speak(text, v) {
  if (!session) {
    const model = await weights();
    notify('正在初始化本机语音合成');
    dict = await (await fetch('./dict.json')).json();
    session = await ort.InferenceSession.create(model, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    });
  }
  if (!voices[v]) voices[v] = new Float32Array(await (await fetch('./' + v + '.bin')).arrayBuffer());
  const tokens = phonemes(text, dict),
    offset = (tokens.length - 3) * 256;
  const out = await session.run({
    tokens: new ort.Tensor('int64', BigInt64Array.from(tokens, BigInt), [1, tokens.length]),
    style: new ort.Tensor('float32', voices[v].slice(offset, offset + 256), [1, 256]),
    speed: new ort.Tensor('float32', Float32Array.of(v === 'm' ? 1.04 : 1.12), [1]),
  });
  return out.audio.data;
}
onmessage = async ({ data }) => {
  try {
    const samples = await speak(data.text, data.voice);
    postMessage({ samples }, [samples.buffer]);
  } catch (err) {
    postMessage({ error: err.message });
  }
};

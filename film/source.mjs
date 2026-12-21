import { trim, rate, soundFile, locate } from './mix.mjs';
import { clean, short } from './story.mjs';
let worker;
const cache = new Map();
export function stopWorker() {
  worker?.terminate();
  worker = null;
}
async function generate(text, voice, progress, signal) {
  worker ??= new Worker(new URL('./voice/speaker.mjs', import.meta.url), { type: 'module' });
  const raw = await new Promise((resolve, reject) => {
    const stop = () => {
      stopWorker();
      reject(Error('已停止制作。'));
    };
    const finish = (err, v) => {
      signal.removeEventListener('abort', stop);
      clearTimeout(timeout);
      if (err) {
        stopWorker();
        reject(Error(err));
      } else resolve(v);
    };
    const timeout = setTimeout(() => finish('配音超时，请使用本机包或换用原声素材。'), 280000);
    signal.addEventListener('abort', stop, { once: true });
    worker.onmessage = ({ data }) =>
      data.progress ? progress(data.progress) : finish(data.error, data.samples);
    worker.onerror = (e) => finish(e.message || '本机不支持语音引擎，请使用新版桌面 Chrome。');
    worker.postMessage({ text, voice });
  });
  const y = new Float32Array(raw.length * 2);
  for (let j = 0; j < raw.length; j++) {
    y[j * 2] = raw[j];
    y[j * 2 + 1] = (raw[j] + (raw[j + 1] || 0)) / 2;
  }
  return trim(y);
}
export async function dub(scene, voice, progress, signal) {
  const id = voice + '|' + scene.text;
  if (cache.has(id)) return cache.get(id);
  const file = soundFile(scene.text, voice);
  let samples;
  if (file) {
    const res = await fetch(file, { signal });
    if (!res.ok) throw Error('样片配音未加载，请刷新重试。');
    const buffer = await new OfflineAudioContext(1, 1, rate).decodeAudioData(await res.arrayBuffer());
    samples = buffer.getChannelData(0);
  } else samples = await generate(scene.text, voice, progress, signal);
  if (cache.size > 55) cache.delete(cache.keys().next().value);
  cache.set(id, samples);
  return samples;
}
export function release(item) {
  if (item?.video) {
    item.video.pause();
    item.video.removeAttribute('src');
    item.video.load();
  }
  if (item?.url) URL.revokeObjectURL(item.url);
}
export async function media(file, teacher = false) {
  const url = URL.createObjectURL(file);
  let video;
  try {
    if (file.size > 220 * 1024 * 1024) throw Error('单个文件最多 220 MB，请先裁出相关章节。');
    const isMovie = file.type.startsWith('video/') || /\.(mov|mp4|webm|m4v)$/i.test(file.name);
    if (teacher && !isMovie) {
      const img = new Image();
      img.src = url;
      await img.decode();
      return { img, url };
    }
    if (isMovie) {
      video = Object.assign(document.createElement('video'), {
        playsInline: true,
        muted: true,
        preload: 'auto',
      });
      await new Promise((ok, fail) => {
        video.onloadeddata = ok;
        video.onerror = () => fail(Error('无法读取视频，请使用 H.264 编码的 MP4。'));
        video.src = url;
      });
      if (teacher) return { img: video, video, url };
      if (video.duration > 1200) throw Error('请选择 20 分钟以内的课程片段。');
    }
    if (!isMovie && file.size > 55 * 1024 * 1024) throw Error('请使用 55 MB 以内的口播片段。');
    const buf = await new OfflineAudioContext(1, 1, rate)
      .decodeAudioData(await file.arrayBuffer())
      .catch(() => {
        throw Error('未读取到音轨，请提供带声音的 MP4、MP3、M4A 或 WAV。');
      });
    if (buf.duration > 1200 || buf.duration < 0.6) throw Error('请使用 0.6 秒到 20 分钟的片段。');
    const audio = buf.getChannelData(0);
    if (buf.numberOfChannels > 1) {
      const b = buf.getChannelData(1);
      for (let i = 0; i < audio.length; i++) audio[i] = (audio[i] + b[i]) * 0.5;
    }
    return { url, video, audio, duration: buf.duration, range: locate(audio, 32) };
  } catch (e) {
    release({ url, video });
    throw e;
  }
}
export async function courseware(file) {
  if (file.size > 40 * 1024 * 1024) throw Error('课件需要小于 40 MB。');
  if (/\.(txt|md)$/i.test(file.name)) {
    const text = await file.text();
    return text
      .split(/\n\s*\n/)
      .map(clean)
      .filter(Boolean)
      .slice(0, 8)
      .map((text) => ({ title: short(text), text }));
  }
  if (file.type.startsWith('image/')) {
    const img = await createImageBitmap(file);
    return [{ title: short(file.name.replace(/\.[^.]+$/, '')), text: '', img }];
  }
  const bytes = await file.arrayBuffer(),
    slides = [];
  if (/\.pptx$/i.test(file.name)) {
    let size = 0;
    const read = fflate.unzipSync(new Uint8Array(bytes), {
      filter: (e) => {
        if (!/^ppt\/slides\/slide[1-8]\.xml$/.test(e.name)) return false;
        size += e.originalSize;
        if (size > 12000000) throw Error('课件内容过大，请转为 PDF。');
        return true;
      },
    });
    for (const name of Object.keys(read).sort()) {
      const doc = new DOMParser().parseFromString(new TextDecoder().decode(read[name]), 'application/xml');
      const lines = Array.from(doc.getElementsByTagNameNS('*', 't'), (el) => clean(el.textContent)).filter(
        Boolean,
      );
      if (lines.length) slides.push({ title: short(lines[0]), text: lines.join('，') });
    }
    if (!slides.length) throw Error('此 PPTX 未提取到文字，请另存为 PDF 后导入以保留版面。');
  } else if (/\.pdf$/i.test(file.name)) {
    const pdf = await import('./vendor/pdf.min.mjs');
    pdf.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href;
    const task = pdf.getDocument({
      data: bytes,
      isEvalSupported: false,
      useSystemFonts: true,
      disableAutoFetch: true,
    });
    try {
      const doc = await task.promise;
      for (let i = 1; i <= Math.min(doc.numPages, 8); i++) {
        const page = await doc.getPage(i),
          view = page.getViewport({ scale: 1 }),
          vp = page.getViewport({ scale: 1500 / Math.max(view.width, view.height) });
        const img = Object.assign(document.createElement('canvas'), { width: vp.width, height: vp.height });
        await page.render({ canvasContext: img.getContext('2d'), viewport: vp }).promise;
        const lines = (await page.getTextContent()).items.map((x) => clean(x.str)).filter(Boolean);
        slides.push({ title: short(lines[0]) || '第 ' + i + ' 页', text: lines.join(' '), img });
        page.cleanup();
      }
    } finally {
      await task.destroy();
    }
  } else throw Error('支持 PDF、PPTX、图片和文本。');
  return slides;
}

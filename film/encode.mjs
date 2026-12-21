import { Muxer, ArrayBufferTarget } from './vendor/mp4-muxer.mjs';
import { rate } from './mix.mjs';
import { painter } from './paint.mjs';
const av = {
  codec: 'avc1.640028',
  width: 1080,
  height: 1920,
  framerate: 30,
  bitrate: 7200000,
  avc: { format: 'avc' },
};
const ac = { codec: 'mp4a.40.2', sampleRate: rate, numberOfChannels: 1, bitrate: 144000 };
export function surface() {
  return Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
}
export function mute(p) {
  p?.video?.pause();
  p?.teacher?.pause?.();
}
export function sync(p, t, play) {
  const s = p.shots.find((x) => x.source);
  const at = s && t >= s.from && t < s.to;
  for (const [v, active, pos] of [
    [p.video, at, at ? p.start + t - s.from - 0.06 : p.start],
    [p.teacher, !!p.teacher?.play, t % (p.teacher?.duration || 1)],
  ]) {
    if (!v?.play) continue;
    if (!active || !play) v.pause();
    const seek = Math.min(v.duration - 0.01, Math.max(0, pos));
    if (!v.seeking && Math.abs(v.currentTime - seek) > (play ? 0.16 : 0.016)) v.currentTime = seek;
    if (play && active && v.paused && !v.ended) v.play().catch(() => {});
  }
}
function check(signal) {
  if (signal.aborted) throw Error('已停止导出。');
}
function render(p) {
  const c = surface(),
    draw = painter(c.getContext('2d', { alpha: false }));
  return { c, frame: (t) => draw(p, t, p.energy[Math.floor(t * 60)] || 0) };
}
export async function encode(p, ctx, update, signal) {
  const canUse =
    window.AudioEncoder &&
    window.VideoEncoder &&
    !p.video &&
    !p.teacher?.play &&
    (await AudioEncoder.isConfigSupported(ac)).supported &&
    (await VideoEncoder.isConfigSupported(av)).supported;
  if (!canUse) return liveExport(p, ctx, update, signal);
  const { c, frame } = render(p);
  const target = new ArrayBufferTarget();
  const mux = new Muxer({
    target,
    fastStart: 'in-memory',
    video: { codec: 'avc', width: 1080, height: 1920 },
    audio: { codec: 'aac', sampleRate: rate, numberOfChannels: 1 },
    firstTimestampBehavior: 'offset',
  });
  let fault;
  const onError = (e) => (fault = e);
  const video = new VideoEncoder({
    output: (d, m) => {
      try {
        mux.addVideoChunk(d, m);
      } catch (e) {
        fault = e;
      }
    },
    error: onError,
  });
  const audio = new AudioEncoder({
    output: (d, m) => {
      try {
        mux.addAudioChunk(d, m);
      } catch (e) {
        fault = e;
      }
    },
    error: onError,
  });
  try {
    video.configure(av);
    audio.configure(ac);
    for (let j = 0; j < p.samples.length; j += 4096) {
      const a = p.samples.subarray(j, j + 4096),
        data = new AudioData({
          format: 'f32',
          sampleRate: rate,
          numberOfFrames: a.length,
          numberOfChannels: 1,
          timestamp: Math.round((j * 1e6) / rate),
          data: a,
        });
      audio.encode(data);
      data.close();
    }
    await audio.flush();
    const total = Math.ceil(p.seconds * 30);
    for (let j = 0; j < total; j++) {
      check(signal);
      if (fault) throw fault;
      frame(j / 30);
      const v = new VideoFrame(c, { timestamp: Math.round((j * 1e6) / 30), duration: 33333 });
      video.encode(v, { keyFrame: j % 60 === 0 });
      v.close();
      if (j % 6 === 0) {
        update(j / total);
        await new Promise((r) => setTimeout(r, 0));
      }
      while (video.encodeQueueSize > 6 && !fault) {
        check(signal);
        await new Promise((r) => setTimeout(r, 6));
      }
    }
    await video.flush();
    if (fault) throw fault;
    mux.finalize();
    return new Blob([target.buffer], { type: 'video/mp4' });
  } finally {
    if (video.state !== 'closed') video.close();
    if (audio.state !== 'closed') audio.close();
  }
}
async function liveExport(p, ctx, update, signal) {
  const mime =
    window.MediaRecorder &&
    [
      'video/mp4;codecs=avc1.640028,mp4a.40.2',
      'video/mp4;codecs=avc1.420028,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm',
    ].find((m) => MediaRecorder.isTypeSupported(m));
  if (!mime || !HTMLCanvasElement.prototype.captureStream)
    throw Error('此浏览器无法录制，请换用桌面 Chrome。');
  const { c, frame } = render(p),
    dest = ctx.createMediaStreamDestination(),
    stream = c.captureStream(30);
  stream.addTrack(dest.stream.getAudioTracks()[0]);
  const parts = [];
  const source = ctx.createBufferSource();
  source.buffer = p.buffer;
  source.connect(dest);
  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 7200000,
    audioBitsPerSecond: 160000,
  });
  let raf, timeout, stop;
  const abort = () => stop?.(Error('录制已中止，请保持页面可见后重试。'));
  const visibility = () => {
    if (document.hidden) abort();
  };
  try {
    signal.addEventListener('abort', abort);
    document.addEventListener('visibilitychange', visibility);
    check(signal);
    sync(p, 0, false);
    frame(0);
    await new Promise((resolve, reject) => {
      recorder.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      let failed;
      recorder.onstop = () => (failed ? reject(failed) : resolve());
      stop = (err) => {
        if (err) failed = err;
        cancelAnimationFrame(raf);
        if (recorder.state !== 'inactive') recorder.stop();
        else if (err) reject(err);
      };
      recorder.onerror = abort;
      recorder.start();
      const start = ctx.currentTime;
      source.start();
      const tick = () => {
        try {
          const t = ctx.currentTime - start;
          if (t >= p.seconds) {
            stop();
            return;
          }
          sync(p, t, true);
          frame(t);
          update(t / p.seconds);
          raf = requestAnimationFrame(tick);
        } catch (e) {
          stop(e);
        }
      };
      timeout = setTimeout(abort, (p.seconds + 10) * 1000);
      tick();
    });
    if (!parts.length) throw Error('未生成媒体数据，请重新导出。');
    return new Blob(parts, { type: mime.split(';')[0] });
  } finally {
    cancelAnimationFrame(raf);
    clearTimeout(timeout);
    source.disconnect();
    mute(p);
    signal.removeEventListener('abort', abort);
    document.removeEventListener('visibilitychange', visibility);
    stream.getTracks().forEach((t) => t.stop());
  }
}

import { series, common, timing, subs } from './story.mjs';
export const rate = 48000;
const lines = series.flatMap((p) => p.scenes.map((s) => s[1])).concat(common);
export function soundFile(text, voice) {
  const idx = lines.indexOf(text);
  return idx >= 0 ? 'media/' + voice + idx + '.mp3' : null;
}
export function trim(data) {
  let a = 0,
    b = data.length - 1;
  while (a < b && Math.abs(data[a]) < 0.005) a++;
  while (b > a && Math.abs(data[b]) < 0.005) b--;
  return data.slice(Math.max(0, a - 3800), b + 7200);
}
export function locate(data, seconds) {
  const len = Math.floor(rate * seconds),
    bins = [],
    w = rate / 10;
  for (let n = 0; n < data.length; n += w) {
    let m = 0;
    for (let j = n; j < n + w && j < data.length; j += 5) m += data[j] * data[j];
    bins.push(Math.min(0.08, Math.sqrt((m * 5) / w)));
  }
  let best = -1,
    start = 0,
    end = 0;
  const count = Math.round(len / w);
  for (let n = 0; n <= Math.max(0, bins.length - count); n += 2) {
    const slice = bins.slice(n, n + count),
      score = slice.reduce((a, b) => a + b, 0) - 2 * ((n ? bins[n] : 0) + (bins[n + count] || 0));
    if (score > best) {
      best = score;
      start = n;
      end = Math.min(bins.length, n + count);
    }
  }
  if (best < 0.004) throw Error('未检测到可用原声，请换一段有音轨的素材。');
  while (start < end && bins[start] < 0.003) start++;
  while (end > start && bins[end - 1] < 0.003) end--;
  return [Math.max(0, start / 10 - 0.15), Math.min(data.length / rate, end / 10 + 0.15)];
}
export function mix(story, settings, tracks) {
  const shots = timing(story.scenes.map((s, i) => ({ ...s, duration: tracks[i].length / rate + 0.2 })));
  const seconds = shots.at(-1).to,
    samples = new Float32Array(Math.ceil(seconds * rate)),
    energy = new Float32Array(Math.ceil(seconds * 60) + 1);
  for (const shot of shots) {
    const track = tracks[shot.index],
      from = Math.floor((shot.from + 0.06) * rate);
    let sum = 0,
      count = 0,
      peak = 0;
    for (let v of track) {
      peak = Math.max(Math.abs(v), peak);
      if (Math.abs(v) > 0.008) {
        sum += v * v;
        count++;
      }
    }
    if (peak < 0.0009) throw Error('该选段音量过低，请换一个有讲解的片段。');
    const gain = Math.min(12, 0.155 / Math.sqrt(sum / Math.max(count, 1)), 1.45 / peak);
    for (let j = 0; j < track.length; j++) {
      const v = track[j] * gain * Math.min(1, j / 330, (track.length - j) / 800);
      samples[from + j] = v;
      energy[Math.floor((from + j) / 800)] += (v * v) / 800;
    }
  }
  for (let i = 0; i < energy.length; i++) energy[i] = Math.min(1, Math.sqrt(energy[i]) * 5);
  // An original slow marimba pattern. Keep the score below speech.
  if (settings.music) {
    const chords = [
      [50, 57, 61, 64, 66],
      [47, 54, 57, 61, 66],
      [43, 50, 57, 59, 62],
      [45, 52, 57, 61, 64],
    ];
    const ping = (t, n, d, gain) => {
      const offset = Math.round(t * rate),
        w = (2 * Math.PI * 440 * Math.pow(2, (n - 69) / 12)) / rate;
      for (let i = 0; i < rate * d * 4 && i + offset < samples.length; i++) {
        const a = gain * Math.exp(-i / (rate * d)) * Math.min(1, i / 1020);
        samples[offset + i] +=
          a * (Math.sin(i * w) + 0.25 * Math.sin(i * w * 2.003) + 0.1 * Math.sin(i * w * 3.997));
      }
    };
    for (let b = 0; b < seconds / 0.32; b++) {
      const c = chords[Math.floor(b / 8) % 4];
      if (b % 8 === 0) {
        ping(b * 0.32, c[0] - 12, 1.16, 0.022);
        ping(b * 0.32, c[2], 1.03, 0.012);
      }
      ping(b * 0.32, c[[1, 3, 2, 4, 2, 1, 3, 4][b % 8]] + 12, 0.27, b % 4 === 0 ? 0.02 : 0.012);
    }
    for (const shot of shots)
      if (shot.index) {
        ping(shot.from, 79, 0.13, 0.033);
        ping(shot.from + 0.08, 81, 0.21, 0.019);
      }
  }
  for (let j = 0; j < samples.length; j++)
    samples[j] = 0.95 * Math.tanh(samples[j] * 1.07) * Math.min(1, (samples.length - j) / (rate * 0.36));
  return {
    title: story.title,
    subject: story.subject,
    settings,
    shots,
    seconds,
    samples,
    energy,
    captions: subs(shots),
  };
}

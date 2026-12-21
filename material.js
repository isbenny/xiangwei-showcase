// A single lesson decode feeds all chosen formats. Only packaged teaching samples are accepted.
const Material = (() => {
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const formats = [
    'video/mp4;codecs=avc1.42001f',
    'video/mp4',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const frame = (v, job, out, progress) => {
    if (job.channel === 'dy') {
      Creation.poster(
        out,
        v,
        job.i,
        job.title,
        job.summary,
        progress,
        null,
        '跟着示范课，自己试一次',
      );
      return;
    }
    const g = out.getContext('2d'),
      w = out.width,
      h = out.height;
    g.fillStyle = '#0e1c38';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c3dafa';
    g.font = 'bold 32px sans-serif';
    g.fillText(job.title, 60, 57, w - 120);
    g.drawImage(v, 112, 86, 1056, 594);
    g.fillStyle = '#63dbd0';
    g.fillRect(0, h - 7, progress * w, 7);
  };
  function graphic(job, v, k = 0) {
    const card = canvas(1080, 1440);
    if (job.channel === 'zh') {
      card.width = 1280;
      card.height = 720;
      const g = card.getContext('2d');
      g.fillStyle = '#f3f7ff';
      g.fillRect(0, 0, 1280, 720);
      g.fillStyle = '#174aa5';
      g.font = '600 27px sans-serif';
      g.fillText('向唯课堂    /    ' + courses[job.i].title, 60, 74);
      g.fillStyle = '#142747';
      g.font = 'bold 50px sans-serif';
      g.fillText(job.title, 60, 165, 1160);
      [job.story.one, job.story.two, job.story.three].forEach((part, n) => {
        g.fillStyle = '#2155be';
        g.font = 'bold 32px sans-serif';
        g.fillText('0' + (n + 1), 60, 278 + n * 104);
        g.fillStyle = '#213658';
        g.font = '38px sans-serif';
        g.fillText(part, 158, 278 + n * 104, 1020);
      });
      g.fillStyle = '#dfeafe';
      g.fillRect(60, 555, 1160, 111);
      g.fillStyle = '#163779';
      g.font = '36px sans-serif';
      g.fillText(job.story.good, 93, 624, 1080);
    } else {
      const story = job.story;
      const still = canvas(960, 540);
      still.getContext('2d').drawImage(v, 0, 0, 960, 540);
      paintLessonCard(
        card,
        k ? '0' + (k + 1) : 'A',
        { a: job.title, b: job.title, how: story.solution, limit: '回到示范课，试一试。' },
        { ...story, theme: job.theme, tip: story.body },
        still,
        null,
      );
    }
    return card;
  }
  const bytes = async (blob) => new Uint8Array(await blob.arrayBuffer());
  const png = async (card) =>
    bytes(
      await new Promise((ok, fail) =>
        card.toBlob((b) => (b ? ok(b) : fail(Error('图片编码失败'))), 'image/png'),
      ),
    );
  function wait(v, event, signal, action) {
    return new Promise((resolve, reject) => {
      function finish(e) {
        clearTimeout(timeout);
        signal.removeEventListener('abort', finish);
        v.removeEventListener(event, finish);
        v.removeEventListener('error', finish);
        if (e?.type === event) resolve();
        else
          reject(
            Error(e?.type === 'abort' ? '已停止制作。' : '读取示范课件失败，请检查网络并重试。'),
          );
      }
      const timeout = setTimeout(finish, 12000);
      v.addEventListener(event, finish);
      v.addEventListener('error', finish);
      signal.addEventListener('abort', finish);
      if (signal.aborted) finish({ type: 'abort' });
      else action();
    });
  }
  async function load(i, signal) {
    const v = Object.assign(document.createElement('video'), {
      muted: true,
      playsInline: true,
      preload: 'auto',
    });
    let url;
    const release = () => {
      if (url) URL.revokeObjectURL(url);
      v.pause();
      v.removeAttribute('src');
      v.load();
    };
    signal.addEventListener('abort', release, { once: true });
    try {
      // A static host may ignore Range and seek back to zero. Make the short
      // public excerpt fully seekable before selecting frames for the export.
      let src = window.offlineClips?.[i];
      if (!src) {
        const res = await fetch('lesson' + i + '.mp4?v=140', { signal });
        if (!res.ok) throw Error('示范课加载失败，请检查网络后重试。');
        const blob = await res.blob();
        signal.throwIfAborted();
        src = url = URL.createObjectURL(blob);
      }
      await wait(v, 'loadeddata', signal, () => {
        v.src = src;
      });
      await wait(v, 'seeked', signal, () => {
        v.currentTime = 12;
      });
      return v;
    } catch (e) {
      release();
      throw e;
    }
  }
  function screen(job) {
    return job.channel === 'dy' ? canvas(720, 1280) : canvas(1280, 720);
  }
  function play(v, job, card, signal, finish) {
    let raf;
    function draw() {
      if (signal.aborted) return;
      frame(v, job, card, (v.currentTime - job.start) / (job.end - job.start));
      if (v.currentTime >= job.end || v.ended) {
        v.pause();
        finish();
        return;
      }
      raf = requestAnimationFrame(draw);
    }
    signal.addEventListener(
      'abort',
      () => {
        cancelAnimationFrame(raf);
        v.pause();
      },
      { once: true },
    );
    v.currentTime = job.start;
    v.play().then(draw).catch(finish);
  }
  async function films(v, jobs, signal, update) {
    if (!jobs.length) return [];
    const mime = window.MediaRecorder && formats.find((x) => MediaRecorder.isTypeSupported(x));
    if (!mime || !HTMLCanvasElement.prototype.captureStream)
      throw Error('此浏览器不支持视频编码。请使用桌面 Chrome，或仅勾选图文。');
    const start = jobs[0].start,
      end = jobs[0].end;
    if (v.currentTime !== start)
      await wait(v, 'seeked', signal, () => {
        v.currentTime = start;
      });
    if (Math.abs(v.currentTime - start) > 0.15) throw Error('选段定位失败，请重新制作。');
    const outputs = [];
    let raf, timeout, stop;
    const aborted = () => stop?.(Error('已停止制作。'));
    const hidden = () => {
      if (document.hidden) stop?.(Error('窗口已切到后台，请回到前台重新制作视频。'));
    };
    try {
      for (const job of jobs) {
        const card = screen(job);
        frame(v, job, card, 0);
        const stream = card.captureStream(24);
        const output = { card, job, stream, parts: [] };
        outputs.push(output);
        const r = (output.recorder = new MediaRecorder(stream, {
          mimeType: mime,
          videoBitsPerSecond: 2400000,
        }));
        r.ondataavailable = (e) => {
          if (e.data.size) output.parts.push(e.data);
        };
        output.done = new Promise((resolve) => (r.onstop = resolve));
        r.onerror = () => stop?.(Error('视频编码中断，请重试。'));
      }
      signal.addEventListener('abort', aborted);
      document.addEventListener('visibilitychange', hidden);
      await new Promise((resolve, reject) => {
        let stopped = false;
        stop = (error) => {
          if (stopped) return;
          stopped = true;
          cancelAnimationFrame(raf);
          v.pause();
          for (const o of outputs) if (o.recorder.state !== 'inactive') o.recorder.stop();
          if (error) reject(error);
          else resolve();
        };
        timeout = setTimeout(() => stop(Error('视频编码超时，请在前台重试。')), 32000);
        if (signal.aborted || document.hidden) return aborted();
        function tick() {
          if (stopped) return;
          const ratio = Math.max(0, Math.min(1, (v.currentTime - start) / (end - start)));
          for (const o of outputs) frame(v, o.job, o.card, ratio);
          update(Math.floor(100 * ratio));
          if (v.ended || v.currentTime >= end) stop();
          else raf = requestAnimationFrame(tick);
        }
        outputs.forEach((o) => o.recorder.start());
        v.play()
          .then(tick)
          .catch(() => stop(Error('视频播放被拦截，请重试。')));
      });
      return await Promise.all(
        outputs.map(async (o) => {
          await o.done;
          const data = await bytes(new Blob(o.parts));
          if (data.length < 5000) throw Error('视频文件不完整，请重试。');
          return { file: o.job.path + '/lesson.' + (mime.includes('mp4') ? 'mp4' : 'webm'), data };
        }),
      );
    } finally {
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
      signal.removeEventListener('abort', aborted);
      document.removeEventListener('visibilitychange', hidden);
      outputs.forEach((o) => o.stream.getTracks().forEach((t) => t.stop()));
    }
  }
  async function produce(jobs, signal, update) {
    const files = [];
    for (const i of new Set(jobs.map((j) => j.i))) {
      const list = jobs.filter((j) => j.i === i);
      const ctl = new AbortController(),
        close = () => ctl.abort();
      signal.addEventListener('abort', close);
      try {
        signal.throwIfAborted();
        update(courses[i].title + ' · 正在读取示范课');
        const v = await load(i, ctl.signal);
        for (const job of list) {
          signal.throwIfAborted();
          if (!job.film)
            for (let k = 0; k < job.pages; k++) {
              signal.throwIfAborted();
              update(job.label + ' · 正在排版 ' + (k + 1) + ' / ' + job.pages);
              files.push({
                file: job.path + '/image-0' + (k + 1) + '.png',
                data: await png(graphic(job, v, k)),
              });
            }
        }
        let progress = -1;
        files.push(
          ...(await films(
            v,
            list.filter((j) => j.film),
            ctl.signal,
            (n) => {
              if (n !== progress) {
                progress = n;
                update(courses[i].title + ' · 正在制作短视频 ' + n + '%，请保持页面可见');
              }
            },
          )),
        );
      } finally {
        close();
        signal.removeEventListener('abort', close);
      }
    }
    return files;
  }
  return { load, graphic, screen, frame, play, produce };
})();
